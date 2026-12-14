<script setup>
import { computed, reactive, ref, watch, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { sites, categories, categoryPath } from '../sites.js'
import { checkMany, newState } from '../check.js'
import CategoryIcon from '../components/CategoryIcon.vue'
import SiteCard from '../components/SiteCard.vue'

// Slider geometry (px). Must match the CSS variables set on .slider below.
const ITEM = 176
const GAP = 16

const route = useRoute()
const router = useRouter()

const items = reactive(sites.map((s) => ({ ...s, ...newState() })))

// ---- category slider ----
// Starts at 0 so the prerendered HTML and the first client render match; ?k= is applied after mount.
const index = ref(0)
const dir = ref(1) // 1 = moved right, -1 = moved left (drives the grid transition)
const current = computed(() => categories[index.value])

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

const stats = (id) => {
  const list = items.filter((i) => i.category === id)
  return {
    total: list.length,
    down: list.filter((i) => i.status === 'down').length,
    loading: list.some((i) => i.status === 'checking'),
  }
}

// swipe support
let touchX = null
const onTouchStart = (e) => (touchX = e.touches[0].clientX)
const onTouchEnd = (e) => {
  if (touchX === null) return
  const dx = e.changedTouches[0].clientX - touchX
  touchX = null
  if (Math.abs(dx) > 40) (dx < 0 ? next : prev)()
}

const onKey = (e) => {
  if (e.key === 'ArrowLeft') prev()
  else if (e.key === 'ArrowRight') next()
}

// ---- checks ----
// Selected category first, so what the user is looking at resolves soonest.
const checkAll = () => {
  const first = current.value.id
  const ordered = [...items].sort((a, b) => (a.category === first ? 0 : 1) - (b.category === first ? 0 : 1))
  return checkMany(ordered.map((i) => [i.slug, i]))
}

onMounted(() => {
  const k = categories.findIndex((c) => c.id === route.query.k)
  if (k > 0) index.value = k
  window.addEventListener('keydown', onKey)
  checkAll()
})
onUnmounted(() => window.removeEventListener('keydown', onKey))

const loading = computed(() => items.some((i) => i.status === 'checking'))
const downCount = computed(() => items.filter((i) => i.status === 'down').length)
const unknownCount = computed(() => items.filter((i) => i.status === 'unknown').length)
const summary = computed(() => {
  if (loading.value) return { cls: 'checking', text: 'Siteler kontrol ediliyor…' }
  if (unknownCount.value === items.length) return { cls: 'checking', text: 'Durum sunucusuna ulaşılamıyor' }
  if (downCount.value === 0) return { cls: 'up', text: 'Tüm siteler çalışıyor' }
  return { cls: 'down', text: `${downCount.value} site erişilemiyor` }
})
</script>

<template>
  <main class="wrap">
    <header class="hero">
      <h1>Çöktü mü<span>?</span></h1>
      <p>Sık kullanılan sitelerin anlık durumu.</p>
    </header>

    <section class="banner" :class="summary.cls">
      <span class="pulse"></span>
      <strong>{{ summary.text }}</strong>
      <button :disabled="loading" @click="checkAll">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" :class="{ spin: loading }">
          <path d="M21 12a9 9 0 1 1-3-6.7L21 8" /><path d="M21 3v5h-5" />
        </svg>
        Yenile
      </button>
    </section>

    <!-- Category slider: selected in the middle, the rest to the sides -->
    <section class="slider" :style="{ '--w': ITEM + 'px', '--gap': GAP + 'px' }" aria-label="Kategoriler">
      <button class="nav" :disabled="index === 0" aria-label="Önceki kategori" @click="prev">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
      </button>

      <div class="viewport" @touchstart.passive="onTouchStart" @touchend.passive="onTouchEnd">
        <ul class="track" :style="{ transform: `translateX(${-(index * (ITEM + GAP) + ITEM / 2)}px)` }">
          <li
            v-for="(c, i) in categories"
            :key="c.id"
            class="cat"
            :class="{ active: i === index }"
            :style="{ '--d': Math.abs(i - index) }"
            :aria-current="i === index"
            @click="go(i)"
          >
            <CategoryIcon :id="c.id" :size="64" :active="i === index" />
            <strong>{{ c.name }}</strong>
            <small>
              <template v-if="stats(c.id).loading">{{ stats(c.id).total }} site · …</template>
              <template v-else-if="stats(c.id).down"><b class="bad">{{ stats(c.id).down }} çöktü</b> · {{ stats(c.id).total }} site</template>
              <template v-else>{{ stats(c.id).total }} site</template>
            </small>
          </li>
        </ul>
      </div>

      <button class="nav" :disabled="index === categories.length - 1" aria-label="Sonraki kategori" @click="next">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6" /></svg>
      </button>
    </section>

    <div class="dots" aria-hidden="true">
      <i v-for="(c, i) in categories" :key="c.id" :class="{ on: i === index }" @click="go(i)"></i>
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

    <footer>Durum bilgisi sunucu tarafından yapılan HTTP kontrolüne dayanır.</footer>
  </main>
</template>

<style scoped>
.wrap { max-width: 880px; margin: 0 auto; padding: 56px 20px 40px; }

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
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px;
  padding: 12px; text-align: center; cursor: pointer; user-select: none;
  background: var(--surface); border: 1px solid var(--border); border-radius: 18px;
  transform: scale(max(0.62, calc(1 - var(--d) * 0.14)));
  opacity: max(0.25, calc(1 - var(--d) * 0.3));
  transition: transform .55s cubic-bezier(.22, 1, .36, 1), opacity .55s, box-shadow .55s, border-color .55s;
}
.cat:hover:not(.active) { border-color: var(--accent); }
.cat.active { cursor: default; border-color: var(--accent); box-shadow: 0 0 0 3px var(--wait-bg), var(--shadow); }
.cat strong { font-size: 0.95rem; line-height: 1.2; }
.cat small { color: var(--muted); font-size: 0.75rem; }
.bad { color: var(--down); font-weight: 600; }

.dots { display: flex; justify-content: center; gap: 6px; margin: 8px 0 24px; }
.dots i { width: 6px; height: 6px; border-radius: 999px; background: var(--border); cursor: pointer; transition: width .3s, background .3s; }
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
  .nav { width: 38px; height: 38px; }
  .grid { grid-template-columns: 1fr; }
}
@media (prefers-reduced-motion: reduce) {
  .track, .cat, .to-left-enter-active, .to-left-leave-active, .to-right-enter-active, .to-right-leave-active { transition-duration: .01ms; }
}
</style>
