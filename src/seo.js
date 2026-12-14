// Turns a head description (see seo-data.js) into <head> tags.
// headParts(): pure, used at build time to inject tags into the prerendered HTML.
// applyHead(): browser only, keeps the tags in sync after client-side navigation.
import { SITE_NAME } from './seo-data.js'

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function tagsFor(head) {
  const t = []
  const meta = (name, content, attr = 'name') => content && t.push({ tag: 'meta', attrs: { [attr]: name, content } })

  meta('description', head.description)
  if (head.keywords?.length) meta('keywords', head.keywords.join(', '))
  meta('robots', head.robots)
  if (head.canonical) t.push({ tag: 'link', attrs: { rel: 'canonical', href: head.canonical } })

  meta('og:locale', 'tr_TR', 'property')
  meta('og:site_name', SITE_NAME, 'property')
  meta('og:type', 'website', 'property')
  meta('og:title', head.title, 'property')
  meta('og:description', head.description, 'property')
  meta('og:url', head.canonical, 'property')
  meta('twitter:card', 'summary')
  meta('twitter:title', head.title)
  meta('twitter:description', head.description)

  for (const ld of head.jsonLd || []) {
    // "<" is escaped so the JSON can never close the script element
    t.push({ tag: 'script', attrs: { type: 'application/ld+json' }, text: JSON.stringify(ld).replace(/</g, '\\u003c') })
  }
  return t
}

export function headParts(head) {
  const tags = tagsFor(head)
    .map(({ tag, attrs, text }) => {
      const a = Object.entries(attrs).map(([k, v]) => `${k}="${esc(v)}"`).join(' ')
      return tag === 'script' ? `<script ${a} data-seo>${text}</script>` : `<${tag} ${a} data-seo>`
    })
    .join('\n    ')
  return { title: esc(head.title), tags }
}

export function applyHead(head) {
  if (!head) return
  document.title = head.title
  document.head.querySelectorAll('[data-seo]').forEach((el) => el.remove())
  for (const { tag, attrs, text } of tagsFor(head)) {
    const el = document.createElement(tag)
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v)
    if (text) el.textContent = text
    el.setAttribute('data-seo', '')
    document.head.appendChild(el)
  }
}
