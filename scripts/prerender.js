try { process.loadEnvFile() } catch {} // load .env if present
// Runs after `vite build` (client) and `vite build --ssr` (see package.json "build").
// Renders every page to static HTML, so search engines get full content, titles, meta tags and JSON-LD
// without running JavaScript. Also writes sitemap.xml, robots.txt, 404.html and the IndexNow key file.
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')
const ssrDir = path.join(root, 'dist-ssr')

const { render, paths, SITE_URL } = await import(pathToFileURL(path.join(ssrDir, 'entry-server.js')).href)
const template = await readFile(path.join(dist, 'index.html'), 'utf8')

if (!template.includes('<!--app-html-->')) throw new Error('index.html lost the <!--app-html--> marker')

// Function replacers: page content may contain "$" sequences that String.replace would interpret.
const fill = ({ html, title, tags }) =>
  template
    .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${title}</title>`)
    .replace('</head>', () => `    ${tags}\n  </head>`)
    .replace('<!--app-html-->', () => html)

async function write(file, content) {
  await mkdir(path.dirname(file), { recursive: true })
  await writeFile(file, content)
}

for (const p of paths) {
  const file = p === '/' ? path.join(dist, 'index.html') : path.join(dist, p, 'index.html')
  await write(file, fill(await render(p)))
}

// Unknown URLs: the server answers these with status 404 + this page
await write(path.join(dist, '404.html'), fill(await render('/404')))

const today = new Date().toISOString().slice(0, 10)
const sitemap =
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  paths.map((p) => `  <url><loc>${SITE_URL}${p}</loc><lastmod>${today}</lastmod></url>`).join('\n') +
  `\n</urlset>\n`
await write(path.join(dist, 'sitemap.xml'), sitemap)

await write(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${SITE_URL}/sitemap.xml\n`)

// IndexNow (Bing, Yandex, ...): the key file proves you own the domain. See scripts/indexnow.js
const key = process.env.INDEXNOW_KEY
if (key) await write(path.join(dist, `${key}.txt`), key)

await rm(ssrDir, { recursive: true, force: true })
console.log(`prerendered ${paths.length} pages + 404, sitemap.xml, robots.txt for ${SITE_URL}`)
if (SITE_URL !== 'https://sitecoktu.com') console.warn(`! Building for ${SITE_URL}, not https://sitecoktu.com`)
