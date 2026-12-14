try { process.loadEnvFile() } catch {} // load .env if present
// Tells Bing, Yandex and other IndexNow search engines that your pages exist or changed.
// (Google does not support IndexNow: submit sitemap.xml in Search Console instead.)
//
//   1. Pick a key (8-128 chars, letters/digits/dashes), e.g. `openssl rand -hex 16`.
//   2. Build with it:   INDEXNOW_KEY=<key> VITE_SITE_URL=https://your-domain npm run build
//      (this writes dist/<key>.txt, which the server then serves at /<key>.txt)
//   3. After deploying: INDEXNOW_KEY=<key> npm run indexnow
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const key = process.env.INDEXNOW_KEY
if (!key) {
  console.error('Set INDEXNOW_KEY (see the comment at the top of this file).')
  process.exit(1)
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const xml = await readFile(path.join(root, 'dist', 'sitemap.xml'), 'utf8')
const urlList = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1])
const host = new URL(urlList[0]).host

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host, key, keyLocation: `https://${host}/${key}.txt`, urlList }),
})
console.log(`IndexNow: submitted ${urlList.length} URLs for ${host} -> HTTP ${res.status}`)
