// Build-time entry: renders any route to HTML. Used only by scripts/prerender.js.
import { createSSRApp } from 'vue'
import { createMemoryHistory } from 'vue-router'
import { renderToString } from 'vue/server-renderer'
import App from './App.vue'
import { createAppRouter } from './router'
import { sites, categories, sitePath, categoryPath } from './sites.js'
import { headParts } from './seo.js'

export { SITE_URL } from './seo-data.js'

// Every indexable page. Adding a site or category to sites.js adds it here automatically.
export const paths = ['/', ...categories.map(categoryPath), ...sites.map(sitePath)]

export async function render(url) {
  const app = createSSRApp(App)
  const router = createAppRouter(createMemoryHistory())
  app.use(router)
  await router.push(url)
  await router.isReady()
  const route = router.currentRoute.value
  const { title, tags } = headParts(route.meta.head(route))
  return { html: await renderToString(app), title, tags }
}
