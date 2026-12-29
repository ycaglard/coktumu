import { createApp, createSSRApp } from 'vue'
import { createWebHistory } from 'vue-router'
import './style.css'
import App from './App.vue'
import { createAppRouter } from './router'
import { applyHead } from './seo.js'
import { initialSnapshotKey } from './check.js'

const el = document.getElementById('app')
// Prerendered pages already contain markup: hydrate it. In `npm run dev` the container is empty.
const app = (el.childElementCount ? createSSRApp : createApp)(App)

let initialSnapshot = null
try {
  initialSnapshot = JSON.parse(document.getElementById('initial-status')?.textContent ?? 'null')
} catch {
  // Static fallback pages and older built shells can start without a snapshot.
}
app.provide(initialSnapshotKey, () => initialSnapshot)

const router = createAppRouter(createWebHistory())
router.afterEach((to) => applyHead(to.meta.head?.(to)))
app.use(router)

router.isReady().then(() => {
  app.mount(el)
  initialSnapshot = null
})
