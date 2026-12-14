// Zero-dependency status checker (Node 18+).
//   GET /api/check/:slug  -> { slug, status: 'up'|'down', code, ms, checkedAt, cached }
//   GET /api/sites        -> list of { slug, name, url }
// In production it also serves the built front end from ../dist.
import http from 'node:http'
import https from 'node:https'
import { readFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { sites, findSite, sitePath } from '../src/sites.js'
import * as history from './history.js'

const PORT = process.env.PORT || 3001
const TIMEOUT_MS = 8_000 // per request
const DEADLINE_MS = 15_000 // hard cap for one site's whole check (HEAD + GET + retry)
const RETRIES = 1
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

function requestInsecure(url, method, redirects = 5) {
  return new Promise((resolve, reject) => {
    const req = https.request(url, { method, headers: BROWSER_HEADERS, rejectUnauthorized: false, timeout: TIMEOUT_MS }, (res) => {
      res.resume()
      const loc = res.headers.location
      if (res.statusCode >= 300 && res.statusCode < 400 && loc && redirects > 0) {
        return requestInsecure(new URL(loc, url).href, method, redirects - 1).then(resolve, reject)
      }
      resolve(res.statusCode)
    })
    req.on('timeout', () => req.destroy(new Error('timeout')))
    req.on('error', reject)
    req.end()
  })
}

async function request(url, method) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS)
  try {
    const res = await fetch(url, {
      method,
      redirect: 'follow',
      signal: ctrl.signal,
      headers: BROWSER_HEADERS,
    })
    res.body?.cancel().catch(() => {})
    return res.status
  } catch (err) {
    if (CHAIN_ERRORS.has(err?.cause?.code)) return requestInsecure(url, method)
    throw err
  } finally {
    clearTimeout(timer)
  }
}

// A response below 500 means the server is alive (401/403/429 are usually bot protection, not outages).
const isUp = (code) => code > 0 && code < 500

async function probeInner(url) {
  let code = 0
  for (let attempt = 0; attempt <= RETRIES; attempt++) {
    for (const method of ['HEAD', 'GET']) {
      try {
        code = await request(url, method)
        // some servers reject HEAD; fall through to GET in that case
        if (method === 'HEAD' && (code === 405 || code === 501 || code >= 400)) continue
        return code
      } catch {
        code = 0
      }
    }
    if (isUp(code)) return code
  }
  return code
}

const cache = new Map() // slug -> { at, promise }

// Never let a single slow site hold a worker slot (or the UI) longer than DEADLINE_MS.
const probe = (url) =>
  Promise.race([probeInner(url), new Promise((resolve) => setTimeout(() => resolve(0), DEADLINE_MS))])

function getStatus(site) {
  const hit = cache.get(site.slug)
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) return hit.promise.then((r) => ({ ...r, cached: true }))

  const promise = limit(async () => {
    const start = Date.now()
    const code = await probe(site.url)
    return {
      slug: site.slug,
      status: isUp(code) ? 'up' : 'down',
      code,
      ms: isUp(code) ? Date.now() - start : null,
      checkedAt: new Date().toISOString(),
      cached: false,
    }
  })
  cache.set(site.slug, { at: Date.now(), promise })
  return promise
}

// ---- scheduled checks (feeds the 24h history shown on detail pages) ----
const SAMPLE_EVERY_MS = Number(process.env.SAMPLE_EVERY_MIN || 5) * 60_000
history.load()
async function sampleAll() {
  await Promise.all(
    sites.map(async (s) => {
      try {
        const r = await getStatus(s)
        if (!r.cached) history.record(s.slug, r.status === 'up', r.ms)
      } catch {}
    }),
  )
  history.save()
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
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.json': 'application/json' }

const mimeOf = (f) => (mime[path.extname(f)] || 'application/octet-stream') + (/\.(html|js|css|json|svg)$/.test(f) ? '; charset=utf-8' : '')

async function send(res, status, file, headers = {}) {
  res.writeHead(status, { 'content-type': mimeOf(file), ...headers })
  res.end(await readFile(file))
}

async function serveStatic(req, res) {
  let rel
  try {
    rel = decodeURIComponent(new URL(req.url, 'http://x').pathname)
  } catch {
    rel = '/__bad__'
  }

  // Old URLs -> new search-friendly URLs (permanent redirect).
  const old = rel.match(/^\/site\/([a-z0-9-]+)\/?$/)
  if (old) {
    const site = findSite(old[1])
    if (site) return void res.writeHead(301, { location: sitePath(site) }).end()
  }
  // Canonical form has no trailing slash.
  if (rel.length > 1 && rel.endsWith('/')) return void res.writeHead(301, { location: rel.slice(0, -1) }).end()

  const candidates = [path.join(dist, rel), path.join(dist, rel, 'index.html')]
  for (const f of candidates) {
    if (!f.startsWith(dist + path.sep) && f !== dist) continue // path traversal guard
    if (existsSync(f) && (await import('node:fs')).statSync(f).isFile()) {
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
    const { pathname } = new URL(req.url, 'http://x')

    if (pathname === '/api/sites') {
      return json(res, 200, sites.map(({ slug, name, url }) => ({ slug, name, url })))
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
      return json(res, 200, history.summary(h[1]))
    }

    if (pathname.startsWith('/api/')) return json(res, 404, { error: 'not found' })
    if (existsSync(dist)) return serveStatic(req, res)
    res.writeHead(404).end('Run `npm run dev` for the front end, or `npm run build` first.')
  })
  .listen(PORT, () => console.log(`Çöktü mü? API listening on http://localhost:${PORT}`))
