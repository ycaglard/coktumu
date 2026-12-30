// Node status checker and HTML server (production uses Node 22).
//   GET /api/check/:slug  -> { slug, status: 'up'|'down'|'unknown', code, ms, checkedAt, cached }
//   GET /api/sites        -> list of { slug, name, url }
// In production it also serves the built front end from ../dist.
import { createReports, receiveReport } from './reports.js'
import http from 'node:http'
import https from 'node:https'
import { readFile, stat } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { sites, findSite, findCategoryBySlug } from '../src/sites.js'
import * as history from './history.js'
import { fillPage } from './render-page.js'
import { isCanonicalPath, redirectPath } from '../src/paths.js'

const reports = createReports()
const PORT = process.env.PORT || 3001
const TIMEOUT_MS = 8_000 // per request
const DEADLINE_MS = 15_000 // includes any retry
const CACHE_TTL_MS = 30_000
const MAX_CONCURRENT = 15
const UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'

// Some sites (Akamai etc.) reset connections that don't look like a real browser navigation.
const BROWSER_HEADERS = {
  'user-agent': UA,
  accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
  'accept-language': 'tr-TR,tr;q=0.9,en;q=0.8',
  'upgrade-insecure-requests': '1',
  'sec-fetch-dest': 'document',
  'sec-fetch-mode': 'navigate',
  'sec-fetch-site': 'none',
  'sec-fetch-user': '?1',
  'sec-ch-ua': '"Chromium";v="124", "Google Chrome";v="124", "Not-A.Brand";v="99"',
  'sec-ch-ua-mobile': '?0',
  'sec-ch-ua-platform': '"macOS"',
}

// ---- concurrency limiter ----
let running = 0
const queue = []
const limit = (fn) =>
  new Promise((resolve, reject) => {
    const run = async () => {
      running++
      try {
        resolve(await fn())
      } catch (e) {
        reject(e)
      } finally {
        running--
        queue.shift()?.()
      }
    }
    running < MAX_CONCURRENT ? run() : queue.push(run)
  })

// ---- the actual check ----
// Some servers send an incomplete certificate chain. Browsers repair that silently, Node doesn't.
// We only care whether the server answers (not about trusting it), so retry once without verification
// for exactly those errors. Self-signed certs (typical ISP block pages) are NOT excused.
const CHAIN_ERRORS = new Set(['UNABLE_TO_VERIFY_LEAF_SIGNATURE', 'UNABLE_TO_GET_ISSUER_CERT_LOCALLY', 'UNABLE_TO_GET_ISSUER_CERT'])

function requestInsecure(url, signal, redirects = 5) {
  return new Promise((resolve, reject) => {
    const req = https.request(url, { headers: BROWSER_HEADERS, rejectUnauthorized: false, signal, timeout: TIMEOUT_MS }, (res) => {
      res.resume()
      const loc = res.headers.location
      if (res.statusCode >= 300 && res.statusCode < 400 && loc && redirects > 0) {
        return requestInsecure(new URL(loc, url).href, signal, redirects - 1).then(resolve, reject)
      }
      resolve(res.statusCode)
    })
    req.on('timeout', () => req.destroy(new Error('timeout')))
    req.on('error', reject)
    req.end()
  })
}

async function request(url, deadline) {
  const signal = AbortSignal.any([deadline, AbortSignal.timeout(TIMEOUT_MS)])
  try {
    const res = await fetch(url, { redirect: 'follow', signal, headers: BROWSER_HEADERS })
    res.body?.cancel().catch(() => {})
    return res.status
  } catch (err) {
    if (CHAIN_ERRORS.has(err?.cause?.code)) return requestInsecure(url, signal)
    throw err
  }
}

const isSuccess = (code) => code >= 200 && code < 300
const isServerError = (code) => code >= 500 && code < 600

async function probe(url) {
  const deadline = AbortSignal.timeout(DEADLINE_MS)
  // GET measures the request a visitor makes. Cancel the body after reading status.
  const sendProbe = () => request(url, deadline).catch(() => 0)
  const code = await sendProbe()
  if (isSuccess(code)) return { status: 'up', code }
  if (isServerError(code)) {
    const retry = await sendProbe()
    if (isSuccess(retry)) return { status: 'up', code: retry }
    if (isServerError(retry)) return { status: 'down', code: retry }
    return { status: 'unknown', code: retry }
  }
  // A 4xx, an unresolved redirect or a transport failure is inconclusive.
  return { status: 'unknown', code }
}

const sampleMinutes = Number(process.env.SAMPLE_EVERY_MIN || 5)
const SAMPLE_EVERY_MS = (Number.isFinite(sampleMinutes) && sampleMinutes > 0 ? sampleMinutes : 5) * 60_000
const FRESH_FOR_MS = SAMPLE_EVERY_MS * 2
const cache = new Map()

function getStatus(site) {
  const hit = cache.get(site.slug)
  if (hit && Date.now() < hit.expiresAt) return hit.promise.then((r) => ({ ...r, cached: true }))

  const entry = { expiresAt: Infinity }
  entry.promise = limit(async () => {
    const start = Date.now()
    const result = await probe(site.url)
    const checkedAt = Date.now()
    return {
      slug: site.slug,
      ...result,
      ms: result.status === 'up' ? checkedAt - start : null,
      checkedAt: new Date(checkedAt).toISOString(),
      expiresAt: checkedAt + FRESH_FOR_MS,
      cached: false,
    }
  }).finally(() => { entry.expiresAt = Date.now() + CACHE_TTL_MS })
  cache.set(site.slug, entry)
  return entry.promise
}

// Only the scheduled sampler writes history. A recently cached check can serve as
// a sample, using its actual timestamp so it cannot be counted twice.
history.load(SAMPLE_EVERY_MS / 1000)
let sampling = false
async function sampleAll() {
  if (sampling) return
  sampling = true
  try {
    await Promise.allSettled(sites.map(async (site) => {
      history.record(await getStatus(site))
    }))
    history.save()
  } catch (err) {
    console.error('Could not save monitoring history', err)
  } finally {
    sampling = false
  }
}
sampleAll()
setInterval(sampleAll, SAMPLE_EVERY_MS).unref?.()
process.on('SIGTERM', () => (history.save(), process.exit(0)))
process.on('SIGINT', () => (history.save(), process.exit(0)))

// ---- http ----
const json = (res, status, body) => {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
  res.end(JSON.stringify(body))
}

const here = path.dirname(fileURLToPath(import.meta.url))
const dist = path.resolve(here, '../dist')
const ssrDir = new URL('../dist-ssr/', import.meta.url)
const templatePath = new URL('template.html', ssrDir)
let renderer = null
if (existsSync(templatePath)) {
  try {
    const [module, template] = await Promise.all([
      import(new URL('entry-server.js', ssrDir).href),
      readFile(templatePath, 'utf8'),
    ])
    renderer = { template, render: module.render }
  } catch (err) {
    console.error('Could not load HTML renderer', err)
  }
}

function scheduledObservations(entries, now = Date.now()) {
  return Object.fromEntries(entries.map(({ slug }) => [slug, history.latest(slug, now, FRESH_FOR_MS)]))
}

function initialSnapshot(routePath) {
  const now = Date.now()
  const detail = routePath.match(/^\/([a-z0-9-]+)-coktu-mu$/)
  const category = findCategoryBySlug(routePath.split('/')[2])
  const entries = detail
    ? [findSite(detail[1])].filter(Boolean)
    : category ? sites.filter((site) => site.category === category.id) : sites
  let reportSummary = null
  if (detail && entries.length) {
    try {
      reportSummary = reports.summary(entries[0], now)
    } catch {
      console.error('Report totals unavailable for', detail[1])
    }
  }
  return {
    reports: reportSummary,
    observations: scheduledObservations(entries, now),
    history: detail ? history.summary(detail[1], FRESH_FOR_MS, Math.floor(now / 1000)) : null,
  }
}
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.json': 'application/json', '.txt': 'text/plain', '.xml': 'application/xml' }

const mimeOf = (f) => (mime[path.extname(f)] || 'application/octet-stream') + (/\.(html|js|css|json|svg|txt|xml)$/.test(f) ? '; charset=utf-8' : '')

async function send(res, status, file, headers = {}) {
  res.writeHead(status, { 'content-type': mimeOf(file), ...headers })
  res.end(await readFile(file))
}

async function serveStatic(requestUrl, res) {
  let rel
  try {
    rel = decodeURIComponent(requestUrl.pathname)
  } catch {
    rel = ''
  }

  const known = isCanonicalPath(rel)
  const destination = redirectPath(rel) ?? (known && rel !== requestUrl.pathname ? rel : null)
  if (destination) return void res.writeHead(301, { location: destination + requestUrl.search }).end()

  if (known && renderer) {
    try {
      const snapshot = initialSnapshot(rel)
      const html = fillPage(renderer.template, await renderer.render(rel, snapshot), snapshot)
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' })
      return res.end(html)
    } catch (err) {
      console.error(`Could not render ${rel}; serving prerendered page`, err)
    }
  }

  // HTML files are public only through their canonical route or the 404 handler.
  const f = known ? path.join(dist, rel, 'index.html') : path.join(dist, rel)
  if (f.startsWith(dist + path.sep) && (known || path.extname(f).toLowerCase() !== '.html')) {
    const info = await stat(f).catch(() => null)
    if (info?.isFile()) {
      const cache = rel.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'public, max-age=300'
      return send(res, 200, f, { 'cache-control': cache })
    }
  }
  // Unknown URL: real 404 status with the friendly page.
  const nf = path.join(dist, '404.html')
  if (existsSync(nf)) return send(res, 404, nf, { 'cache-control': 'no-store' })
  res.writeHead(404).end('Not found')
}

http
  .createServer(async (req, res) => {
    let requestUrl
    try {
      if (!req.url?.startsWith('/')) throw new Error('Expected a relative request target')
      requestUrl = new URL(`http://localhost${req.url}`)
    } catch {
      return json(res, 400, { error: 'invalid request URL' })
    }
    const { pathname, searchParams } = requestUrl

    const report = pathname.match(/^\/api\/reports\/([a-z0-9-]+)$/)
    if (report) {
      const site = findSite(report[1])
      if (!site) return json(res, 404, { error: 'unknown site' })
      if (!['GET', 'POST'].includes(req.method)) return json(res, 405, { error: 'unsupported method' })
      try {
        const status = req.method === 'POST' ? await receiveReport(req, site, reports) : 200
        if (status >= 400 && status !== 409) return json(res, status, { error: 'report rejected' })
        return json(res, status, reports.summary(site))
      } catch {
        return json(res, 503, { error: 'reports unavailable' })
      }
    }

    if (pathname === '/api/sites') {
      return json(res, 200, sites.map(({ slug, name, url }) => ({ slug, name, url })))
    }

    if (pathname === '/api/status') {
      const slug = searchParams.get('category')
      const category = slug === null ? null : findCategoryBySlug(slug)
      if (slug !== null && !category) return json(res, 404, { error: 'unknown category' })
      const entries = category ? sites.filter((site) => site.category === category.id) : sites
      return json(res, 200, { observations: scheduledObservations(entries) })
    }

    const m = pathname.match(/^\/api\/check\/([a-z0-9-]+)$/)
    if (m) {
      // Only configured sites can be checked (prevents use as an open proxy / SSRF).
      const site = findSite(m[1])
      if (!site) return json(res, 404, { error: 'unknown site' })
      return json(res, 200, await getStatus(site))
    }

    const h = pathname.match(/^\/api\/history\/([a-z0-9-]+)$/)
    if (h) {
      if (!findSite(h[1])) return json(res, 404, { error: 'unknown site' })
      return json(res, 200, history.summary(h[1], FRESH_FOR_MS))
    }

    if (pathname.startsWith('/api/')) return json(res, 404, { error: 'not found' })
    if (existsSync(dist)) return serveStatic(requestUrl, res)
    res.writeHead(404).end('Run `npm run dev` for the front end, or `npm run build` first.')
  })
  .listen(PORT, () => console.log(`Çöktü mü? API listening on http://localhost:${PORT}`))
