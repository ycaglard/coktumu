// Pure SEO data (no DOM access): used by the router (client) and by the prerender step (build time).
import { sites, findCategory, sitePath, categoryPath } from './sites.js'

export const SITE_NAME = 'Çöktü mü?'
// Set VITE_SITE_URL at build time (e.g. in .env.production) to your real domain.
export const SITE_URL = ((import.meta.env && import.meta.env.VITE_SITE_URL) || 'https://sitecoktu.com').replace(/\/+$/, '')

export const absUrl = (path) => SITE_URL + path

const breadcrumbs = (items) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: absUrl(path) })),
})

// Questions shown on the page AND exported as FAQPage JSON-LD (Google requires them to match).
// Answers never claim a live state: the live state is shown by the status panel.
export function faqFor(site) {
  const cat = findCategory(site.category)
  const n = site.name
  return [
    {
      q: `${n} çöktü mü?`,
      a: `${n} için sayfadaki durum göstergesi, sunucumuzdan yapılan anlık bir HTTP kontrolüne dayanır. "Çalışıyor" yazıyorsa site yanıt veriyor demektir. "Çöktü" yazıyorsa site yanıt vermiyor ya da sunucu hatası dönüyor demektir.`,
    },
    {
      q: `${n} neden açılmıyor?`,
      a: `${n} açılmıyorsa olası nedenler şunlardır. ${cat.causes.join(' ')}`,
    },
    {
      q: `${n} açılmıyorsa ne yapmalıyım?`,
      a: `Önce bu sayfadaki durum göstergesine bakın. Site "Çalışıyor" görünüyor ama sizde açılmıyorsa sayfayı yenileyin, tarayıcı önbelleğini temizleyin, farklı bir ağ (mobil veri veya başka bir Wi-Fi) ya da tarayıcı deneyin ve DNS ayarlarınızı kontrol edin. Site "Çöktü" görünüyorsa sorun genellikle sitenin kendisindedir ve düzelmesini beklemeniz gerekir.`,
    },
    {
      q: `${n} durumu ne sıklıkla kontrol ediliyor?`,
      a: `Sayfayı açtığınızda ve "Yeniden kontrol et" düğmesine bastığınızda anlık kontrol yapılır. Ayrıca sunucumuz siteleri düzenli aralıklarla kontrol edip son 24 saatlik erişim geçmişini kaydeder.`,
    },
  ]
}

export function homeHead() {
  return {
    title: 'Çöktü mü? Sitelerin anlık durumu',
    description: 'Netflix, e-Devlet, bankalar ve daha fazlası çöktü mü? Popüler sitelerin anlık erişim durumunu ücretsiz kontrol edin.',
    keywords: ['çöktü mü', 'site çöktü mü', 'site durumu', 'açılmıyor', 'erişim sorunu'],
    canonical: absUrl('/'),
    jsonLd: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME, url: absUrl('/'), inLanguage: 'tr' }],
  }
}

export function siteHead(site) {
  const cat = findCategory(site.category)
  const path = sitePath(site)
  return {
    title: `${site.name} çöktü mü? Anlık durum | ${SITE_NAME}`,
    description: `${site.name} çöktü mü? ${site.name} şu an açılıyor mu? Anlık HTTP kontrolüyle durumu ve son 24 saatlik erişim geçmişini görün.`,
    keywords: site.keywords,
    canonical: absUrl(path),
    jsonLd: [
      breadcrumbs([
        ['Ana sayfa', '/'],
        [cat.name, categoryPath(cat)],
        [`${site.name} çöktü mü?`, path],
      ]),
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqFor(site).map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
      },
    ],
  }
}

export function categoryHead(cat) {
  const list = sites.filter((s) => s.category === cat.id)
  const path = categoryPath(cat)
  return {
    title: `${cat.name} siteleri çöktü mü? Anlık durum | ${SITE_NAME}`,
    description: `${cat.name} kategorisindeki ${list.length} sitenin çöküp çökmediğini anlık kontrol edin. ${cat.blurb}`,
    keywords: [`${cat.name} çöktü mü`, `${cat.name} siteleri açılmıyor`, `${cat.name} site durumu`],
    canonical: absUrl(path),
    jsonLd: [
      breadcrumbs([
        ['Ana sayfa', '/'],
        [cat.name, path],
      ]),
      {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: `${cat.name} siteleri`,
        itemListElement: list.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: `${s.name} çöktü mü?`, url: absUrl(sitePath(s)) })),
      },
    ],
  }
}

export function notFoundHead() {
  return {
    title: `Sayfa bulunamadı | ${SITE_NAME}`,
    description: 'Aradığınız sayfa bulunamadı.',
    robots: 'noindex, follow',
    keywords: [],
    jsonLd: [],
  }
}
