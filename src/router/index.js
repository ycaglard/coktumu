import { createRouter } from 'vue-router'
import Home from '../views/Home.vue'
import SiteDetail from '../views/SiteDetail.vue'
import Category from '../views/Category.vue'
import NotFound from '../views/NotFound.vue'
import { findSite, findCategoryBySlug } from '../sites.js'
import { redirectPath } from '../paths.js'
import { homeHead, siteHead, categoryHead, notFoundHead } from '../seo-data.js'

// `meta.head(route)` describes the <head> for a route. It is used by the client (after navigation)
// and by the build-time prerender. Unknown slugs get a noindex head and render the NotFound view.
export function createAppRouter(history) {
  const router = createRouter({
    history,
    routes: [
      { path: '/', name: 'home', component: Home, meta: { head: () => homeHead() } },
      {
        path: '/kategori/:slug',
        name: 'category',
        component: Category,
        meta: { head: (r) => { const c = findCategoryBySlug(r.params.slug); return c ? categoryHead(c) : notFoundHead() } },
      },
      {
        // /e-devlet-coktu-mu -> params.slug = "e-devlet". Works for every site in sites.js, no per-site config.
        path: '/:slug([a-z0-9-]+)-coktu-mu',
        name: 'site',
        component: SiteDetail,
        meta: { head: (r) => { const s = findSite(r.params.slug); return s ? siteHead(s) : notFoundHead() } },
      },
      { path: '/:pathMatch(.*)*', name: 'notfound', component: NotFound, meta: { head: () => notFoundHead() } },
    ],
    scrollBehavior: () => ({ top: 0 }),
  })
  router.beforeEach((to) => {
    const destination = redirectPath(to.path)
    if (destination) return { path: destination, query: to.query, hash: to.hash, replace: true }
  })
  return router
}
