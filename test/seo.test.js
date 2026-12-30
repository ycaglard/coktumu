import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { sites } from '../src/sites.js'
import { faqFor } from '../src/service-guides.js'
import { isCanonicalPath, paths, retiredPaths, validatePaths } from '../src/paths.js'

const projectFile = (name) => new URL('../' + name, import.meta.url)
const read = (name) => readFile(projectFile(name), 'utf8')

test('the sitemap preserves published URLs or maps them to their final destinations', async () => {
  validatePaths()
  const published = JSON.parse(await read('test/published-paths.json'))
  for (const url of published) {
    assert.ok(isCanonicalPath(url) || isCanonicalPath(retiredPaths.get(url)), 'Unmapped URL removal: ' + url)
  }
  const sitemap = await read('dist/sitemap.xml')
  assert.doesNotMatch(sitemap, /<lastmod>/)
  assert.deepEqual([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((entry) => new URL(entry[1]).pathname), paths)
})

test('prerendered pages remain discoverable and have unique metadata and matching schema', async () => {
  const anchorGraph = new Map()
  const titles = new Set()
  const descriptions = new Set()
  let curatedFAQs = 0
  for (const path of paths) {
    const html = await read(path === '/' ? 'dist/index.html' : `dist${path}/index.html`)
    assert.equal([...html.matchAll(/<h1\b/g)].length, 1, path)
    assert.doesNotMatch(html, /name="keywords"|name="robots"[^>]+noindex/, path)
    const [, title] = /<title>([^<]+)<\/title>/.exec(html)
    const [, description] = /name="description" content="([^"]+)"/.exec(html)
    assert.ok(!titles.has(title), title)
    assert.ok(!descriptions.has(description), description)
    titles.add(title)
    descriptions.add(description)
    const links = [...html.matchAll(/<a [^>]*href="(\/[^"]*)"/g)].map((entry) => entry[1])
    for (const link of links) assert.ok(isCanonicalPath(link), `Broken internal link ${link} on ${path}`)
    anchorGraph.set(path, links)
    if (path.startsWith('/kategori/')) {
      assert.ok(html.indexOf('<h2') < html.indexOf('<h3'), path)
    }
    for (const [, ld] of html.matchAll(/<script type="application\/ld\+json" data-seo>(.*?)<\/script>/g)) {
      const schema = JSON.parse(ld)
      if (schema['@type'] === 'FAQPage') {
        curatedFAQs++
        const visible = html.slice(html.indexOf('<body>'))
        for (const { name, acceptedAnswer } of schema.mainEntity) {
          assert.ok(visible.includes(name), path)
          assert.ok(visible.includes(acceptedAnswer.text), path)
        }
      }
      for (const item of schema.itemListElement ?? []) {
        assert.ok(isCanonicalPath(new URL(item.item ?? item.url).pathname), path)
      }
    }
  }
  assert.equal(curatedFAQs, sites.length)
  assert.equal(new Set(sites.map(site => faqFor(site)[0].a)).size, sites.length)
  const reached = new Set(['/'])
  for (let i = 0; i < 2; i++) {
    for (const source of [...reached]) {
      for (const link of anchorGraph.get(source)) reached.add(link)
    }
  }
  assert.equal(reached.size, paths.length)
})

test('featured links lead to brand questions and tailored troubleshooting', async () => {
  const { featuredSlugs, question } = await import('../src/service-profile.js')
  const { findSite, sitePath } = await import('../src/sites.js')
  const { faqFor } = await import('../src/service-guides.js')
  const nav = (await read('dist/index.html')).match(/<nav[^>]*class="featured"[^>]*>(.*?)<\/nav>/s)[1]
  assert.equal(new Set(featuredSlugs).size, 12)
  assert.equal(question(findSite('whatsapp-web')), 'WhatsApp çöktü mü?')
  for (const site of featuredSlugs.map(findSite)) {
    const path = sitePath(site)
    assert.ok(nav.includes('href="' + path + '"'), path)
    const html = await read('dist' + path + '/index.html')
    assert.ok(html.includes('<title>' + question(site)), path)
    assert.ok(html.includes('>' + question(site) + '</h1>'), path)
    assert.ok(html.includes(faqFor(site)[0].q + '</h3>'), path)
  }
})
