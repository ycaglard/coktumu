// Used for build-time fallback pages and request-time status rendering.
import { createSSRApp } from 'vue'
import { createMemoryHistory } from 'vue-router'
import { renderToString } from 'vue/server-renderer'
import App from './App.vue'
import { createAppRouter } from './router'
import { headParts } from './seo.js'
import { initialSnapshotKey } from './check.js'

export { SITE_URL } from './seo-data.js'

// Every indexable page. Adding a site or category to sites.js adds it here automatically.
export { paths } from './paths.js'

export async function render(url, initialSnapshot = null) {
  const app = createSSRApp(App)
  app.provide(initialSnapshotKey, () => initialSnapshot)
  const router = createAppRouter(createMemoryHistory())
  app.use(router)
  await router.push(url)
  await router.isReady()
  const route = router.currentRoute.value
  const { title, tags } = headParts(route.meta.head(route))
  return { html: await renderToString(app), title, tags }
}
