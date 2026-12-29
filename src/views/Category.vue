<script setup>
import { computed, reactive, onMounted, onUnmounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { sites, categories, findCategoryBySlug, categoryPath } from '../sites.js'
import { loadScheduledStatuses, newState, statusSummary, useInitialSnapshot, useStatusExpiry } from '../check.js'
import SiteCard from '../components/SiteCard.vue'
import NotFound from './NotFound.vue'

const route = useRoute()
const category = computed(() => findCategoryBySlug(route.params.slug))

const initial = useInitialSnapshot()
const items = reactive(sites.map((s) => ({ ...s, ...newState(initial?.observations[s.slug]) })))
useStatusExpiry(() => items)
const list = computed(() => (category.value ? items.filter((i) => i.category === category.value.id) : []))
const summary = computed(() => statusSummary(list.value))

let refresh
function run() {
  refresh?.abort()
  if (!category.value) return
  refresh = new AbortController()
  loadScheduledStatuses(list.value, refresh.signal, category.value.slug)
}
onMounted(() => {
  if (!initial) run()
})
watch(category, run)
onUnmounted(() => refresh?.abort())
</script>

<template>
  <NotFound v-if="!category" />
  <main v-else class="wrap">
    <nav class="crumbs" aria-label="Sayfa yolu">
      <RouterLink to="/">Ana sayfa</RouterLink><span>›</span><span>{{ category.name }}</span>
    </nav>

    <header>
      <h1>{{ category.name }} siteleri çöktü mü?</h1>
      <p class="lead">{{ category.blurb }}</p>
      <p class="count">{{ summary }}</p>
    </header>

    <section aria-labelledby="monitored-sites">
      <h2 id="monitored-sites">İzlenen siteler</h2>
      <div class="grid">
        <SiteCard v-for="s in list" :key="s.slug" :site="s" />
      </div>
    </section>

    <section class="causes">
      <h2>{{ category.name }} siteleri neden açılmaz?</h2>
      <ul>
        <li v-for="c in category.causes" :key="c">{{ c }}</li>
      </ul>
    </section>

    <nav class="cats" aria-label="Diğer kategoriler">
      <h2>Diğer kategoriler</h2>
      <RouterLink v-for="c in categories.filter((x) => x.id !== category.id)" :key="c.id" :to="categoryPath(c)">{{ c.name }}</RouterLink>
    </nav>
  </main>
</template>

<style scoped>
.wrap { max-width: 880px; margin: 0 auto; padding: 40px 20px; }
.crumbs { display: flex; gap: 8px; align-items: center; font-size: 0.85rem; color: var(--muted); margin-bottom: 20px; }
.crumbs a { color: var(--muted); text-decoration: none; }
.crumbs a:hover { color: var(--accent); }
h1 { margin: 0 0 8px; font-size: clamp(1.6rem, 5vw, 2.3rem); letter-spacing: -0.03em; }
.lead { margin: 0 0 6px; color: var(--muted); line-height: 1.6; }
.count { margin: 0 0 24px; font-weight: 600; }
.grid { display: grid; gap: 12px; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); }
h2 { font-size: 1.1rem; margin: 36px 0 10px; }
.causes ul { margin: 0; padding-left: 20px; color: var(--muted); line-height: 1.7; }
.cats { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.cats h2 { width: 100%; }
.cats a { padding: 6px 14px; border-radius: 999px; font-size: 0.85rem; text-decoration: none; color: var(--text); background: var(--surface); border: 1px solid var(--border); }
.cats a:hover { border-color: var(--accent); color: var(--accent); }
@media (max-width: 520px) { .grid { grid-template-columns: 1fr; } }
</style>
