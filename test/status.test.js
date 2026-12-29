import assert from 'node:assert/strict'
import { readFile, mkdtemp, writeFile, rm } from 'node:fs/promises'
import http from 'node:http'
import { tmpdir } from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { findSite } from '../src/sites.js'
import { check, newState, statusSummary } from '../src/check.js'

test('production responses use scheduled observations and distinguish inconclusive checks', async (t) => {
  const fixture = await mkdtemp(path.join(tmpdir(), 'coktumu-reports-'))
  const previousDir = process.env.DATA_DIR
  const previousSampler = process.env.SAMPLE_EVERY_MIN
  const realFetch = globalThis.fetch
  const realCreateServer = http.createServer

  let handle
  let probes = 0
  let release
  const ready = new Promise((resolve) => { release = resolve })
  const now = Date.now() / 1000
  const fixtures = {
    'e-devlet': [
      [now - 1200, 1, 100],
      [now - 870, 'down', null, 503],
      [now - 570, 'down', null, 503],
      [now - 270, 'up', 100, 200],
      [now - 90, 'unknown', null, 429],
      [now - 30, 'up', 120, 200],
    ],
    'netflix-tr': [[now - 750, 'up', 100, 200]],
    'google': [[now - 30, 'unknown', null, 403]],
    'youtube': [[now - 900, 'down', null, 503], [now - 600, 'down', null, 503], [now - 300, 'unknown', null, 429]],
    'instagram': [[now - 220, 1, 50], [now - 100, 0, null]],
  }
  await writeFile(path.join(fixture, 'history.json'), JSON.stringify(fixtures))
  process.env.DATA_DIR = fixture
  process.env.SAMPLE_EVERY_MIN = '5'
  http.createServer = (callback) => {
    handle = callback
    return { listen() {} }
  }

  const outcomes = new Map([
    ['e-devlet', [200]],
    ['google', [403]],
    ['instagram', [404]],
    ['netflix-tr', [429]],
    ['youtube', [503, 502]],
    ['twitch', [503, 200]],
  ].map(([slug, codes]) => [findSite(slug).url, codes]))
  globalThis.fetch = async (url, { method = 'GET' } = {}) => {
    assert.equal(method, 'GET')
    probes++
    await ready
    const codes = outcomes.get(url)
    if (!codes) throw new Error('Unavailable from the monitor')
    return { status: codes.length > 1 ? codes.shift() : codes[0], body: null }
  }

  const request = async (url) => {
    const result = {}
    await handle({ url }, {
      writeHead(status, headers) { Object.assign(result, { status, headers }); return this },
      end(body) { result.body = body?.toString() },
    })
    return result
  }
  const parseSnapshot = (body) => JSON.parse(body.match(/id="initial-status">([^<]+)<\/script>/)[1])

  try {
    await import('../server/index.js')
    const sitemap = await readFile(new URL('../dist/sitemap.xml', import.meta.url), 'utf8')
    const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]))

    await t.test('the full sitemap still returns the correct status and canonical', async () => {
      const startupProbes = probes
      for (const url of paths) {
        const page = await request(url.pathname)
        assert.equal(page.status, 200, url.pathname)
        assert.match(page.body, new RegExp('rel="canonical" href="' + url.href + '"'))
        assert.equal(page.headers['cache-control'], 'no-store')
      }
      assert.equal(probes, startupProbes, 'HTML requests do not initiate checks')
      assert.equal((await request('/site/e-devlet')).headers.location, '/e-devlet-coktu-mu')
      assert.equal((await request('/missing-coktu-mu')).status, 404)
    })

    await t.test('discovery files and canonical redirects serve accurate HTTP responses', async () => {
      const robots = await request('/robots.txt')
      const xml = await request('/sitemap.xml')
      assert.equal(robots.headers['content-type'], 'text/plain; charset=utf-8')
      assert.equal(xml.headers['content-type'], 'application/xml; charset=utf-8')
      assert.match(robots.body, /Disallow: \/api\//)
      assert.match(robots.body, /Sitemap: https:\/\/[^\n]+\/sitemap\.xml/)
      for (const [alias, canonical] of [
        ['/index.html?k=social', '/?k=social'],
        ['/kategori/spor/index.html', '/kategori/spor'],
        ['/kategori/spor/', '/kategori/spor'],
        ['/E-Devlet-Coktu-Mu/', '/e-devlet-coktu-mu'],
        ['/e-devlet-coktu-mu/index.html', '/e-devlet-coktu-mu'],
        ['/site/e-devlet/?utm_source=example', '/e-devlet-coktu-mu?utm_source=example'],
        ['/%65-devlet-coktu-mu', '/e-devlet-coktu-mu'],
      ]) {
        const redirect = await request(alias)
        assert.equal(redirect.status, 301, alias)
        assert.equal(redirect.headers.location, canonical, alias)
        assert.equal((await request(canonical)).status, 200, alias)
      }
      for (const url of ['/404.html', '/missing/index.html', '/kategori/missing/', '/%FF']) {
        const page = await request(url)
        assert.equal(page.status, 404, url)
        assert.match(page.body, /name="robots" content="noindex, follow"/)
      }
    })

    await t.test('scheduled status reads and category navigation require no probes', async () => {
      const startupProbes = probes
      const aggregate = JSON.parse((await request('/api/status')).body).observations
      const category = JSON.parse((await request('/api/status?category=kamu-hizmetleri')).body).observations
      assert.equal(aggregate['e-devlet'].status, 'up')
      assert.equal(aggregate['google'].status, 'unknown')
      assert.ok(Object.hasOwn(category, 'e-devlet'))
      assert.ok(!Object.hasOwn(category, 'google'))
      assert.equal((await request('/api/status?category=missing')).status, 404)
      assert.equal(probes, startupProbes)
    })

    await t.test('HTML and hydration payload reflect fresh, stale, unknown, and historical results', async () => {
      const { body } = await request('/e-devlet-coktu-mu')
      const snapshot = parseSnapshot(body)
      assert.equal(snapshot.observations['e-devlet'].status, 'up')
      assert.equal(snapshot.history.samples24h, 4)
      assert.equal(snapshot.history.unknown24h, 1)
      assert.equal(snapshot.history.uptime24h, 50)
      assert.equal(snapshot.history.outages.length, 1)
      assert.equal(snapshot.history.outages[0].recovered, true)
      assert.match(body, /son kontrolde izleme sunucumuza yanıt verdi/)
      assert.match(body, /<time datetime="[^"]+"[^>]*>Son kontrol:/)
      assert.match(body, /Son kesintiler/)
      assert.match(body, /<ul class="outages"/)
      assert.match(body, /%50/)

      const stale = await request('/netflix-tr-coktu-mu')
      assert.match(stale.body, /Son gözlem güncel değil/)
      assert.equal(parseSnapshot(stale.body).observations['netflix-tr'].status, 'stale')
      assert.match((await request('/google-coktu-mu')).body, /Güncel durum doğrulanamadı/)
      const old = await request('/instagram-coktu-mu')
      assert.equal(parseSnapshot(old.body).history.uptime24h, null)
      assert.match(old.body, /kesin sonuç veren kontrol kaydı yok/)
      const interrupted = parseSnapshot((await request('/youtube-coktu-mu')).body).history.outages[0]
      assert.equal(interrupted.ongoing, false)
      assert.equal(interrupted.recovered, false)

      const home = await request('/')
      assert.match(home.body, /güncel durumu bilinmiyor/)
      assert.doesNotMatch(home.body, /Tüm siteler son kontrolde yanıt verdi/)
      const category = await request('/kategori/kamu-hizmetleri')
      assert.match(category.body, /1 site yanıt verdi/)
      assert.match(category.body, /güncel durumu bilinmiyor/)
    })

    release()
    await t.test('HTTP classifications treat blocks and ambiguous failures as unknown', async () => {
      for (const [slug, status, code] of [
        ['e-devlet', 'up', 200],
        ['google', 'unknown', 403],
        ['instagram', 'unknown', 404],
        ['netflix-tr', 'unknown', 429],
        ['youtube', 'down', 502],
        ['twitch', 'up', 200],
        ['akbank', 'unknown', 0],
      ]) {
        const { body } = await request('/api/check/' + slug)
        const result = JSON.parse(body)
        assert.equal(result.status, status, slug)
        assert.equal(result.code, code, slug)
      }
    })
  } finally {
    release()
    await new Promise((resolve) => setImmediate(resolve))
    globalThis.fetch = realFetch
    http.createServer = realCreateServer
    if (previousDir === undefined) delete process.env.DATA_DIR
    else process.env.DATA_DIR = previousDir
    if (previousSampler === undefined) delete process.env.SAMPLE_EVERY_MIN
    else process.env.SAMPLE_EVERY_MIN = previousSampler
    await rm(fixture, { recursive: true, force: true })
  }
})

test('unknown results never produce an all-up summary', () => {
  assert.match(statusSummary([{ status: 'up' }, { status: 'unknown' }]), /1 sitenin güncel durumu bilinmiyor/)
  assert.match(statusSummary([{ status: 'unknown' }]), /1 sitenin güncel durumu bilinmiyor/)
  assert.match(statusSummary([{ status: 'stale' }, { status: 'down' }]), /1 site sunucu hatası verdi/)
})

test('a late response after navigation cannot overwrite the current status', async () => {
  const realFetch = globalThis.fetch
  const state = newState()
  const oldRequest = new AbortController()
  const nextRequest = new AbortController()
  let completeOld
  globalThis.fetch = (url) => {
    const slug = url.split('/').at(-1)
    const response = { ok: true, json: async () => ({ slug, status: slug === 'old' ? 'down' : 'up', code: 200 }) }
    if (slug === 'old') return new Promise((resolve) => { completeOld = () => resolve(response) })
    return Promise.resolve(response)
  }
  try {
    const pending = check('old', state, oldRequest.signal)
    oldRequest.abort()
    await check('next', state, nextRequest.signal)
    completeOld()
    await pending
    assert.equal(state.status, 'up')
    assert.equal(state.code, 200)
    assert.equal(state.pending, false)
  } finally {
    globalThis.fetch = realFetch
  }
})
