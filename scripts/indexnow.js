try { process.loadEnvFile() } catch {} // load .env if present
import { readFile } from 'node:fs/promises'

const args = process.argv.slice(2)
const firstPublish = args.length === 1 && args[0] === '--all'
if (!args.length || (!firstPublish && args.some((arg) => !arg.startsWith('/') || arg.startsWith('//')))) {
  throw new Error('Pass changed canonical paths, or --all for an initial submission')
}

const key = process.env.INDEXNOW_KEY
if (!key || !/^[a-z0-9-]{8,128}$/i.test(key)) throw new Error('Set a valid INDEXNOW_KEY')

const dist = new URL('../dist/', import.meta.url)
const xml = await readFile(new URL('sitemap.xml', dist), 'utf8')
const known = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => new URL(match[1]))
const origin = known[0]?.origin
if (!origin || known.some((url) => url.origin !== origin)) throw new Error('Invalid sitemap origin')
const byPath = new Map(known.map(({ pathname, href }) => [pathname, href]))
const urlList = firstPublish ? known.map(({ href }) => href) : [...new Set(args)].map((path) => {
  const url = byPath.get(path)
  if (!url) throw new Error(`Not a canonical sitemap path: ${path}`)
  return url
})
const keyLocation = new URL(`${key}.txt`, origin).href
const keyFile = await fetch(keyLocation, { redirect: 'error', signal: AbortSignal.timeout(10_000) })
if (!keyFile.ok || (await keyFile.text()).trim() !== key) {
  throw new Error('The deployed IndexNow key does not match this build')
}

const host = new URL(origin).host
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host, key, keyLocation, urlList }),
  signal: AbortSignal.timeout(10_000),
})
if (!res.ok) throw new Error(`IndexNow rejected the request with HTTP ${res.status}`)
console.log(`IndexNow: accepted ${urlList.length} URLs for ${host} (HTTP ${res.status})`)
