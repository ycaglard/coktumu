<script setup>
import { computed, nextTick, reactive, ref, watch, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { sites, categories, categoryPath, findSite, sitePath } from '../sites.js'
import { checkMany, newState, statusCounts, statusSummary, loadScheduledStatuses, useInitialSnapshot, useStatusExpiry } from '../check.js'
import { featuredSlugs, question } from '../service-profile.js'
import CategoryIcon from '../components/CategoryIcon.vue'
import SiteCard from '../components/SiteCard.vue'

// Slider geometry (px). Must match the CSS variables set on .slider below.
const ITEM = 176
const GAP = 16

const route = useRoute()
const router = useRouter()

const featured = featuredSlugs.map(findSite)
const initial = useInitialSnapshot()
const items = reactive(sites.map((s) => ({ ...s, ...newState(initial?.observations[s.slug]) })))
useStatusExpiry(() => items)

// ---- category slider ----
// Starts at 0 so the prerendered HTML and the first client render match; ?k= is applied after mount.
const index = ref(0)
const dir = ref(1) // 1 = moved right, -1 = moved left (drives the grid transition)
const current = computed(() => categories[index.value])
const viewport = ref(null)
const animatedIcons = ref(false)
const sliderVisible = ref(false)
const foreground = ref(false)
const reducedMotion = ref(true)
const showAnimation = computed(() => animatedIcons.value && sliderVisible.value && foreground.value && !reducedMotion.value)
let observer
let motion
const syncVisibility = () => { foreground.value = !document.hidden }
const syncMotion = () => { reducedMotion.value = motion?.matches ?? false }


function go(i) {
  const next = Math.min(categories.length - 1, Math.max(0, i))
  if (next === index.value) return
  dir.value = next > index.value ? 1 : -1
  index.value = next
}
const prev = () => go(index.value - 1)
const next = () => go(index.value + 1)

// Keep the selected category in the URL so "back" returns here.
watch(index, () => router.replace({ query: { k: current.value.id } }))

const visible = computed(() => items.filter((i) => i.category === current.value.id))

const stats = computed(() => Object.fromEntries(categories.map(({ id }) => {
  const list = items.filter((item) => item.category === id)
  return [id, { total: list.length, ...statusCounts(list) }]
})))

// swipe support
let touchX = null
const onTouchStart = (e) => (touchX = e.touches[0].clientX)
const onTouchEnd = (e) => {
  if (touchX === null) return
  const dx = e.changedTouches[0].clientX - touchX
  touchX = null
  if (Math.abs(dx) > 40) (dx < 0 ? next : prev)()
}

async function onKey(event) {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
  event.preventDefault()
  if (event.key === 'Home') go(0)
  else if (event.key === 'End') go(categories.length - 1)
  else if (event.key === 'ArrowLeft') prev()
  else next()
  await nextTick()
  viewport.value?.querySelector('button[aria-pressed="true"]')?.focus({ preventScroll: true })
}

// The aggregate comes from scheduled observations. User refresh checks only the visible list.
const loading = ref(false)
let refresh
let snapshotRequest

async function refreshVisible() {
  if (loading.value) return
  const controller = new AbortController()
  refresh = controller
  loading.value = true
  const visibleItems = [...visible.value]
  try {
    await checkMany(visibleItems, controller.signal)
  } finally {
    if (refresh === controller) loading.value = false
  }
}

async function loadSnapshot() {
  if (snapshotRequest) return
  snapshotRequest = new AbortController()
  try {
    await loadScheduledStatuses(items, snapshotRequest.signal)
  } finally {
    snapshotRequest = null
  }
}

onMounted(() => {
  const k = categories.findIndex((c) => c.id === route.query.k)
  if (k > 0) index.value = k
  if (!initial) loadSnapshot()

  if (typeof IntersectionObserver === 'function' && viewport.value) {
    observer = new IntersectionObserver(([entry]) => { sliderVisible.value = entry.isIntersecting })
    observer.observe(viewport.value)
  } else sliderVisible.value = true

  motion = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null
  motion?.addEventListener?.('change', syncMotion)
  document.addEventListener('visibilitychange', syncVisibility)
  syncMotion()
  syncVisibility()
})
watch(current, () => {
  refresh?.abort()
  loading.value = false
  if (visible.value.some((item) => !item.checkedAt || item.status === 'stale')) {
    loadSnapshot()
  }
})
onUnmounted(() => {
  refresh?.abort()
  snapshotRequest?.abort()
  observer?.disconnect()
  motion?.removeEventListener?.('change', syncMotion)
  document.removeEventListener('visibilitychange', syncVisibility)
})

const summary = computed(() => {
  const { up, down } = statusCounts(items)
  return {
    cls: down ? 'down' : up === items.length ? 'up' : 'checking',
    text: statusSummary(items),
  }
})
</script>

<template>
  <main class="wrap">
    <header class="hero">
      <h1>Çöktü mü<span>?</span></h1>
      <p>Sık kullanılan sitelerin anlık durumu.</p>
    </header>

    <nav class="featured" aria-labelledby="popular-title">
      <h2 id="popular-title">Popüler hizmetler</h2>
      <div>
        <RouterLink v-for="site in featured" :key="site.slug" :to="sitePath(site)">{{ question(site) }}</RouterLink>
      </div>
    </nav>

    <section class="banner" :class="summary.cls">
      <span class="pulse"></span>
      <strong>{{ summary.text }}</strong>
      <button :disabled="loading" @click="refreshVisible">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" :class="{ spin: loading }">
          <path d="M21 12a9 9 0 1 1-3-6.7L21 8" /><path d="M21 3v5h-5" />
        </svg>
        Kategoriyi yenile
      </button>
    </section>

    <!-- Category slider: selected in the middle, the rest to the sides -->
    <section class="slider" :style="{ '--w': ITEM + 'px', '--gap': GAP + 'px' }" aria-label="Kategoriler">
      <button class="nav" :disabled="index === 0" aria-label="Önceki kategori" @click="prev">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
      </button>

      <div ref="viewport" class="viewport" @keydown="onKey" @touchstart.passive="onTouchStart" @touchend.passive="onTouchEnd">
        <ul class="track" :style="{ transform: `translateX(${-(index * (ITEM + GAP) + ITEM / 2)}px)` }">
          <li
            v-for="(c, i) in categories"
            :key="c.id"
            class="cat"
            :class="{ active: i === index }"
            :style="{ '--d': Math.abs(i - index) }"
          >
            <button type="button" class="category-button" :aria-pressed="i === index"
              :tabindex="i === index ? 0 : -1" @click="go(i)">
              <CategoryIcon :id="c.id" :size="64" :animate="showAnimation && i === index" />
              <strong>{{ c.name }}</strong>
              <small>
                {{ stats[c.id].total }} site
                <b v-if="stats[c.id].down" class="bad"> · {{ stats[c.id].down }} hata</b>
                <template v-if="stats[c.id].unknown"> · {{ stats[c.id].unknown }} bilinmiyor</template>
              </small>
            </button>
          </li>
        </ul>
      </div>

      <button class="nav" :disabled="index === categories.length - 1" aria-label="Sonraki kategori" @click="next">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6" /></svg>
      </button>
    </section>

    <div class="slider-footer">
      <div class="dots" aria-hidden="true">
        <i v-for="(c, i) in categories" :key="c.id" :class="{ on: i === index }"></i>
      </div>
      <button type="button" class="motion-toggle" :aria-pressed="animatedIcons" @click="animatedIcons = !animatedIcons">
        3B simgeler
      </button>
    </div>

    <div class="title-row">
      <h2 class="section-title">{{ current.name }}</h2>
      <RouterLink :to="categoryPath(current)" class="all">Kategori sayfası →</RouterLink>
    </div>

    <Transition :name="dir > 0 ? 'to-left' : 'to-right'" mode="out-in">
      <section :key="current.id" class="grid">
        <SiteCard v-for="s in visible" :key="s.slug" :site="s" />
      </section>
    </Transition>

    <!-- Plain links to every category page: crawlable entry points for search engines -->
    <nav class="cats" aria-label="Tüm kategoriler">
      <RouterLink v-for="c in categories" :key="c.id" :to="categoryPath(c)">{{ c.name }}</RouterLink>
    </nav>

    <footer>Durum bilgisi izleme sunucumuzdan yapılan son HTTP kontrollerine dayanır.</footer>
  </main>
</template>

<style scoped>
.wrap { max-width: 880px; margin: 0 auto; padding: 56px 20px 40px; }

.featured { margin-bottom: 24px; }
.featured h2 { font-size: 1.05rem; margin: 0 0 12px; }
.featured div { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(178px, 100%), 1fr)); gap: 8px; }
.featured a {
  display: flex; align-items: center; padding: 10px 12px; min-height: 44px;
  border: 1px solid var(--border); background: var(--surface); border-radius: 10px;
  color: var(--text); text-decoration: none; font-weight: 600; font-size: .86rem;
}
.featured a:hover, .featured a:focus-visible { border-color: var(--accent); color: var(--accent); }
@media (max-width: 520px) {
  .featured div { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .featured a { overflow-wrap: anywhere; padding: 8px; }
}
.hero { text-align: center; margin-bottom: 32px; }
h1 { margin: 0; font-size: clamp(2.4rem, 6vw, 3.4rem); font-weight: 800; letter-spacing: -0.04em; }
h1 span { color: var(--accent); }
.hero p { margin: 8px 0 0; color: var(--muted); }

/* ---- summary banner ---- */
.banner {
  display: flex; align-items: center; gap: 12px;
  padding: 14px 16px; border-radius: 14px;
  border: 1px solid var(--border); background: var(--surface);
  box-shadow: var(--shadow); margin-bottom: 28px;
}
.banner strong { flex: 1; font-weight: 600; }
.banner button {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 8px 14px; border-radius: 10px; border: 1px solid var(--border);
  background: var(--bg); color: var(--text); font: inherit; font-size: 0.9rem; cursor: pointer;
  transition: border-color .15s;
}
.banner button:hover:not(:disabled) { border-color: var(--accent); }
.banner button:disabled { opacity: .6; cursor: default; }
.pulse { width: 10px; height: 10px; border-radius: 50%; background: var(--wait); box-shadow: 0 0 0 4px var(--wait-bg); }
.banner.up .pulse { background: var(--up); box-shadow: 0 0 0 4px var(--up-bg); }
.banner.down .pulse { background: var(--down); box-shadow: 0 0 0 4px var(--down-bg); }

/* ---- category slider ---- */
.slider { display: flex; align-items: center; gap: 8px; }
.nav {
  flex: none; width: 44px; height: 44px; border-radius: 50%;
  display: grid; place-items: center; cursor: pointer;
  border: 1px solid var(--border); background: var(--surface); color: var(--text);
  box-shadow: var(--shadow); transition: transform .2s, border-color .2s, opacity .2s;
}
.nav:hover:not(:disabled) { border-color: var(--accent); color: var(--accent); transform: scale(1.08); }
.nav:active:not(:disabled) { transform: scale(.95); }
.nav:disabled { opacity: .35; cursor: default; box-shadow: none; }

.viewport {
  position: relative; flex: 1; min-width: 0; height: 190px; overflow: hidden;
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 14%, #000 86%, transparent);
  mask-image: linear-gradient(90deg, transparent, #000 14%, #000 86%, transparent);
  touch-action: pan-y;
}
.track {
  position: absolute; top: 0; bottom: 0; left: 50%;
  display: flex; align-items: center; gap: var(--gap);
  margin: 0; padding: 0; list-style: none;
  transition: transform .55s cubic-bezier(.22, 1, .36, 1);
  will-change: transform;
}
.cat {
  flex: none; width: var(--w); height: 156px;
  user-select: none;
  background: var(--surface); border: 1px solid var(--border); border-radius: 18px;
  transform: scale(max(0.62, calc(1 - var(--d) * 0.14)));
  opacity: max(0.25, calc(1 - var(--d) * 0.3));
  transition: transform .55s cubic-bezier(.22, 1, .36, 1), opacity .55s, box-shadow .55s, border-color .55s;
}
.category-button {
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px;
  width: 100%; height: 100%; padding: 10px; border: 0; border-radius: inherit;
  color: inherit; font: inherit; background: none; text-align: center; cursor: pointer;
}
.category-button:focus-visible { outline: 2px solid var(--accent); outline-offset: -3px; }
.cat:hover:not(.active) { border-color: var(--accent); }
.cat.active { cursor: default; border-color: var(--accent); box-shadow: 0 0 0 3px var(--wait-bg), var(--shadow); }
.cat strong { font-size: 0.95rem; line-height: 1.2; }
.cat small { color: var(--muted); font-size: 0.75rem; }
.bad { color: var(--down); font-weight: 600; }

.slider-footer { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 12px; margin: 4px 0 20px; }
.dots { display: flex; align-items: center; gap: 5px; }
.motion-toggle {
  min-height: 36px; padding: 4px 10px; border-radius: 8px; border: 1px solid var(--border);
  color: var(--muted); background: var(--surface); font: inherit; font-size: .75rem; cursor: pointer;
}
.motion-toggle[aria-pressed="true"] { color: var(--accent); border-color: var(--accent); }
.dots i { width: 6px; height: 6px; border-radius: 999px; background: var(--border); transition: width .3s, background .3s; }
.dots i.on { width: 22px; background: var(--accent); }

.title-row { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin: 0 0 14px; }
.section-title { margin: 0; font-size: 1.15rem; font-weight: 700; }
.all { color: var(--accent); text-decoration: none; font-size: 0.85rem; font-weight: 600; }

/* ---- site cards ---- */
.grid { display: grid; gap: 12px; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); }

/* grid swap, direction-aware */
.to-left-enter-active, .to-left-leave-active,
.to-right-enter-active, .to-right-leave-active { transition: opacity .25s ease, transform .25s ease; }
.to-left-enter-from { opacity: 0; transform: translateX(32px); }
.to-left-leave-to { opacity: 0; transform: translateX(-32px); }
.to-right-enter-from { opacity: 0; transform: translateX(-32px); }
.to-right-leave-to { opacity: 0; transform: translateX(32px); }

.spin { animation: spin 1s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

.cats { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 36px; }
.cats a { padding: 6px 14px; border-radius: 999px; font-size: 0.8rem; text-decoration: none; color: var(--muted); background: var(--surface); border: 1px solid var(--border); }
.cats a:hover { border-color: var(--accent); color: var(--accent); }

footer { margin-top: 28px; text-align: center; color: var(--muted); font-size: 0.8rem; }

@media (max-width: 520px) {
  .banner { flex-wrap: wrap; }
  .grid { grid-template-columns: 1fr; }
}
@media (prefers-reduced-motion: reduce) {
  .motion-toggle { display: none; }
  .spin { animation: none; }
  .track, .cat, .to-left-enter-active, .to-left-leave-active, .to-right-enter-active, .to-right-leave-active { transition-duration: .01ms; }
}
</style>
