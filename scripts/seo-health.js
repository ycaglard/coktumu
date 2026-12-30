// Read-only monitoring of our own canonical pages. No external links or live probes.
import { paths } from '../src/paths.js'
import { sites, sitePath } from '../src/sites.js'
import { setTimeout as delay } from 'node:timers/promises'

const origin = 'https://sitecoktu.com'
const canonical = new Set(paths)
const services = new Map(sites.map(site => [sitePath(site), site.slug]))
const issues = []
const graph = new Map()
const titles = new Map()
const descriptions = new Map()
const issue = (priority, path, evidence) => issues.push({ priority, url: origin + path, evidence })

async function visit(path, inspect) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch(origin + path, {
        redirect: 'manual', signal: AbortSignal.timeout(15000),
        headers: { 'User-Agent': 'SiteCoktu-SEO-Health/1.0' },
      })
      const body = await response.text()
      if ((response.status >= 500 || response.status === 429) && !attempt) {
        await delay(3000)
        continue
      }
      inspect(response, body)
      return
    } catch (error) {
      if (attempt) issue('P1', path, 'Check incomplete: ' + (error.cause?.message ?? error.message))
      else await delay(1500)
    }
  }
}

function page(path, response, body) {
  if (response.status !== 200) return issue('P0', path, 'HTTP ' + response.status)
  if (/noindex/i.test(response.headers.get('x-robots-tag') ?? '') || /<meta[^>]+name="(?:robots|googlebot)"[^>]+noindex/i.test(body)) issue('P0', path, 'noindex')
  const canonicals = [...body.matchAll(/<link rel="canonical" href="([^"]+)"/g)]
  if (canonicals.length !== 1 || canonicals[0][1] !== origin + path) issue('P1', path, 'Incorrect canonical')
  for (const [name, pattern, seen] of [
    ['title', /<title>([^<]+)<\/title>/g, titles],
    ['description', /<meta name="description" content="([^"]+)"/g, descriptions],
  ]) {
    const entries = [...body.matchAll(pattern)]
    if (entries.length !== 1) issue('P1', path, 'Missing or repeated ' + name)
    else {
      const value = entries[0][1]
      if (seen.has(value)) issue('P2', path, 'Duplicate ' + name + ' with ' + seen.get(value))
      seen.set(value, path)
    }
  }
  if ([...body.matchAll(/<h1\b/g)].length !== 1) issue('P1', path, 'Expected one H1')
  const links = [...body.matchAll(/<a [^>]*href="(\/[^"]*)"/g)].map(m => m[1].split(/[?#]/)[0])
  for (const link of links) if (!canonical.has(link)) issue('P2', path, 'Noncanonical internal link ' + link)
  graph.set(path, links)
  if (!services.has(path)) return
  const raw = body.match(/id="initial-status">([^<]+)<\/script>/)?.[1]
  if (!raw) return issue('P1', path, 'Missing SSR snapshot')
  const snapshot = JSON.parse(raw)
  const observation = snapshot.observations?.[services.get(path)]
  if (!observation?.checkedAt || observation.status === 'stale' || !(observation.expiresAt > Date.now())) {
    issue('P1', path, 'Stale or absent check: ' + (observation?.checkedAt ?? 'none'))
  }
  for (const marker of ['Son kontrol:', 'Son kesintiler', 'class="faq"', '30 ve 90 günlük erişim geçmişi']) {
    if (!body.includes(marker)) issue('P2', path, 'Missing visible section: ' + marker)
  }
}

await visit('/robots.txt', (r, body) => {
  if (r.status !== 200 || /^Disallow:\s*\/\s*$/mi.test(body) || !body.includes(origin + '/sitemap.xml')) issue('P0', '/robots.txt', 'Check crawl rules or sitemap declaration')
})
await visit('/sitemap.xml', (r, body) => {
  const urls = [...body.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1])
  if (r.status !== 200 || !urls.length) return issue('P0', '/sitemap.xml', 'Sitemap unavailable')
  for (const path of paths) if (!urls.includes(origin + path)) issue('P1', path, 'Missing from sitemap')
  for (const url of urls) if (!url.startsWith(origin + '/') || !canonical.has(url.slice(origin.length))) issue('P2', '/sitemap.xml', 'Unexpected URL ' + url)
  if (new Set(urls).size !== urls.length) issue('P2', '/sitemap.xml', 'Duplicate entries')
})
await visit('/site/e-devlet', r => {
  if (r.status !== 301 || new URL(r.headers.get('location'), origin).pathname !== '/e-devlet-coktu-mu') issue('P1', '/site/e-devlet', 'Unexpected legacy redirect')
})
await visit('/missing-coktu-mu', r => {
  if (r.status !== 404) issue('P2', '/missing-coktu-mu', 'Expected 404, got ' + r.status)
})
await visit('/', (r, body) => page('/', r, body))
if (graph.has('/')) {
  for (const path of paths.slice(1)) {
    await delay(200)
    await visit(path, (r, body) => page(path, r, body))
    if (issues.filter(i => /HTTP (429|5\d\d)|Check incomplete/.test(i.evidence)).length >= 3) break
  }
}
if (graph.size === paths.length) {
  const reached = new Set(['/'])
  for (const path of reached) for (const link of graph.get(path) ?? []) reached.add(link)
  for (const path of paths) if (!reached.has(path)) issue('P1', path, 'Unreachable from homepage')
}
console.log(JSON.stringify({ at: new Date().toISOString(), checked: graph.size, expected: paths.length, issues }, null, 2))
if (issues.length || graph.size !== paths.length) process.exitCode = 1
