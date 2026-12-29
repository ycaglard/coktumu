// Pure SEO data (no DOM access): used by the router (client) and by the prerender step (build time).
import { sites, findCategory, sitePath, categoryPath } from './sites.js'
import { question, serviceTitle } from './service-profile.js'
import { faqFor } from './service-guides.js'

export const SITE_NAME = 'Çöktü mü?'
// Set VITE_SITE_URL at build time (e.g. in .env.production) to your real domain.
export const SITE_URL = ((import.meta.env && import.meta.env.VITE_SITE_URL) || 'https://sitecoktu.com').replace(/\/+$/, '')

export const absUrl = (path) => SITE_URL + path

const breadcrumbs = (items) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: absUrl(path) })),
})

export function homeHead() {
  return {
    title: 'Çöktü mü? Sitelerin anlık durumu',
    description: 'Netflix, e-Devlet, bankalar ve daha fazlası çöktü mü? Popüler sitelerin anlık erişim durumunu ücretsiz kontrol edin.',
    canonical: absUrl('/'),
    jsonLd: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME, url: absUrl('/'), inLanguage: 'tr' }],
  }
}

export function siteHead(site) {
  const cat = findCategory(site.category)
  const path = sitePath(site)
  const faq = faqFor(site)
  return {
    title: serviceTitle(site),
    description: `${site.name} için son HTTP kontrolünün sonucunu, 24 saatlik erişim geçmişini ve kaydedilen kesintileri görün.`,
    canonical: absUrl(path),
    jsonLd: [
      breadcrumbs([
        ['Ana sayfa', '/'],
        [cat.name, categoryPath(cat)],
        [question(site), path],
      ]),
      ...(faq.length ? [{
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faq.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
      }] : []),
    ],
  }
}

export function categoryHead(cat) {
  const list = sites.filter((s) => s.category === cat.id)
  const path = categoryPath(cat)
  return {
    title: `${cat.name} siteleri çöktü mü? Erişim durumu`,
    description: `${cat.blurb} İzlenen site sayısı: ${list.length}.`,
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
        itemListElement: list.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: question(s), url: absUrl(sitePath(s)) })),
      },
    ],
  }
}

export function notFoundHead() {
  return {
    title: `Sayfa bulunamadı | ${SITE_NAME}`,
    description: 'Aradığınız sayfa bulunamadı.',
    robots: 'noindex, follow',
    jsonLd: [],
  }
}
