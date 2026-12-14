<script setup>
import { computed, reactive, ref, watch, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { findSite, findCategory, categoryPath, sitePath, related } from '../sites.js'
import { check, loadHistory, newState, label, host, favicon } from '../check.js'
import { faqFor } from '../seo-data.js'
import NotFound from './NotFound.vue'

const route = useRoute()
const site = computed(() => findSite(route.params.slug))
const category = computed(() => (site.value ? findCategory(site.value.category) : null))
const faq = computed(() => (site.value ? faqFor(site.value) : []))
const others = computed(() => (site.value ? related(site.value, 6) : []))

const state = reactive(newState())
const history = ref(null)

function run() {
  if (!site.value) return
  const slug = site.value.slug
  check(slug, state)
  loadHistory(slug).then((h) => {
    if (site.value?.slug === slug) history.value = h
  })
}

// Client only: never runs during prerender.
onMounted(run)
// The component is reused when navigating between two site pages.
watch(
  () => site.value?.slug,
  () => {
    Object.assign(state, { status: 'checking', ms: null, code: null, checkedAt: null })
    history.value = null
    run()
  },
)

const BUCKET_LABELS = { up: 'Çalışıyor', down: 'Kesinti', partial: 'Kısmi sorun', none: 'Veri yok' }
const bucketTitle = (i) => {
  const h = history.value
  const t = new Date((h.from + i * h.bucketSeconds) * 1000).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
  return `${t} · ${BUCKET_LABELS[h.buckets[i]]}`
}
const fmtDate = (sec) => new Date(sec * 1000).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })
const fmtMin = (m) => (m < 60 ? `${m} dk` : `${Math.floor(m / 60)} sa${m % 60 ? ` ${m % 60} dk` : ''}`)
</script>

<template>
  <NotFound v-if="!site" />
  <main v-else class="wrap">
    <nav class="crumbs" aria-label="Sayfa yolu">
      <RouterLink to="/">Ana sayfa</RouterLink><span>›</span>
      <RouterLink :to="categoryPath(category)">{{ category.name }}</RouterLink><span>›</span>
      <span>{{ site.name }}</span>
    </nav>

    <article class="panel" :class="state.status">
      <img :src="favicon(site.url)" alt="" width="56" height="56" />
      <h1>{{ site.name }} çöktü mü?</h1>
      <p class="status">
        <span class="dot"></span>
        <template v-if="state.status === 'up'">{{ site.name }} şu an çalışıyor.</template>
        <template v-else-if="state.status === 'down'">{{ site.name }} şu an erişilemiyor.</template>
        <template v-else-if="state.status === 'unknown'">Durum sunucusuna ulaşılamadı.</template>
        <template v-else>Kontrol ediliyor…</template>
      </p>
      <p class="info">
        <span class="badge">{{ label[state.status] }}</span>
        <span v-if="state.code">HTTP {{ state.code }}</span>
        <span v-if="state.ms !== null">{{ state.ms }} ms</span>
        <span v-if="state.checkedAt">Son kontrol: {{ state.checkedAt }}</span>
      </p>
      <button :disabled="state.status === 'checking'" @click="run">Yeniden kontrol et</button>
    </article>

    <section v-if="history" class="history">
      <h2>{{ site.name }} son 24 saat</h2>
      <template v-if="history.coverageHours >= 1 && history.uptime24h !== null">
        <p class="uptime"><strong>%{{ history.uptime24h }}</strong> erişilebilirlik <small>({{ history.samples24h }} kontrol)</small></p>
        <div class="bars" role="img" :aria-label="`Son 24 saatlik durum: %${history.uptime24h} erişilebilirlik`">
          <i v-for="(b, i) in history.buckets" :key="i" :class="b" :title="bucketTitle(i)"></i>
        </div>
        <div class="axis"><span>24 saat önce</span><span>Şimdi</span></div>
        <h3>Son kesintiler</h3>
        <ul v-if="history.outages.length" class="outages">
          <li v-for="o in history.outages" :key="o.from">
            <b>{{ fmtDate(o.from) }}</b> · {{ fmtMin(o.minutes) }}<template v-if="o.ongoing"> · devam ediyor</template>
          </li>
        </ul>
        <p v-else class="muted">Son günlerde kayıtlı bir kesinti yok.</p>
      </template>
      <p v-else class="muted">Erişim geçmişi toplanıyor. Birkaç saat içinde burada görünecek.</p>
    </section>

    <section class="about">
      <h2>{{ site.name }} nedir?</h2>
      <p>{{ site.description }}</p>
      <a :href="site.url" target="_blank" rel="noopener">{{ host(site.url) }} adresine git →</a>
      <ul class="tags">
        <li v-for="k in site.keywords" :key="k">{{ k }}</li>
      </ul>
    </section>

    <section class="faq">
      <h2>Sık sorulan sorular</h2>
      <div v-for="f in faq" :key="f.q" class="qa">
        <h3>{{ f.q }}</h3>
        <p>{{ f.a }}</p>
      </div>
    </section>

    <section v-if="others.length" class="more">
      <h2>{{ category.name }} kategorisindeki diğer siteler</h2>
      <ul>
        <li v-for="o in others" :key="o.slug"><RouterLink :to="sitePath(o)">{{ o.name }} çöktü mü?</RouterLink></li>
      </ul>
      <RouterLink :to="categoryPath(category)" class="all">Tüm {{ category.name }} siteleri →</RouterLink>
    </section>
  </main>
</template>

<style scoped>
.wrap { max-width: 720px; margin: 0 auto; padding: 40px 20px; }
.crumbs { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; font-size: 0.85rem; color: var(--muted); }
.crumbs a { color: var(--muted); text-decoration: none; }
.crumbs a:hover { color: var(--accent); }

.panel {
  margin: 20px 0 28px; padding: 36px 24px; text-align: center;
  background: var(--surface); border: 1px solid var(--border); border-radius: 18px; box-shadow: var(--shadow);
}
.panel img { border-radius: 14px; background: var(--bg); padding: 6px; }
h1 { margin: 12px 0 8px; font-size: clamp(1.6rem, 5vw, 2.2rem); letter-spacing: -0.03em; }
.status { display: inline-flex; align-items: center; gap: 10px; margin: 0; font-size: 1.1rem; font-weight: 600; }
.dot { width: 12px; height: 12px; border-radius: 50%; background: var(--wait); box-shadow: 0 0 0 4px var(--wait-bg); }
.up .dot { background: var(--up); box-shadow: 0 0 0 4px var(--up-bg); }
.down .dot { background: var(--down); box-shadow: 0 0 0 4px var(--down-bg); }
.up .status { color: var(--up); }
.down .status { color: var(--down); }
.info { display: flex; flex-wrap: wrap; gap: 12px; justify-content: center; align-items: center; color: var(--muted); font-size: 0.85rem; margin: 12px 0 20px; }
.badge { padding: 3px 10px; border-radius: 999px; font-weight: 600; color: var(--wait); background: var(--wait-bg); }
.up .badge { color: var(--up); background: var(--up-bg); }
.down .badge { color: var(--down); background: var(--down-bg); }
button {
  padding: 9px 18px; border-radius: 10px; border: 1px solid var(--border);
  background: var(--bg); color: var(--text); font: inherit; cursor: pointer;
}
button:hover:not(:disabled) { border-color: var(--accent); }
button:disabled { opacity: .6; cursor: default; }

section { margin-bottom: 32px; }
h2 { font-size: 1.2rem; margin: 0 0 10px; }
h3 { font-size: 1rem; margin: 18px 0 6px; }
.muted { color: var(--muted); margin: 0; }

.history { padding: 20px; background: var(--surface); border: 1px solid var(--border); border-radius: 16px; }
.uptime { margin: 0 0 12px; font-size: 1.05rem; }
.uptime strong { font-size: 1.6rem; letter-spacing: -0.02em; }
.uptime small { color: var(--muted); }
.bars { display: grid; grid-template-columns: repeat(48, 1fr); gap: 2px; height: 34px; }
.bars i { border-radius: 3px; background: var(--border); }
.bars i.up { background: var(--up); }
.bars i.down { background: var(--down); }
.bars i.partial { background: var(--wait); }
.axis { display: flex; justify-content: space-between; margin-top: 6px; font-size: 0.75rem; color: var(--muted); }
.outages { margin: 0; padding-left: 20px; line-height: 1.8; }

.about p, .qa p { color: var(--muted); line-height: 1.7; margin: 0 0 12px; }
.about a { color: var(--accent); text-decoration: none; font-weight: 500; }
.tags { list-style: none; padding: 0; margin: 20px 0 0; display: flex; flex-wrap: wrap; gap: 8px; }
.tags li { padding: 4px 12px; border-radius: 999px; font-size: 0.8rem; background: var(--surface); border: 1px solid var(--border); color: var(--muted); }

.qa h3 { margin: 16px 0 4px; }
.qa p { margin: 0; }

.more ul { list-style: none; padding: 0; margin: 0 0 12px; display: grid; gap: 8px; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); }
.more li a { display: block; padding: 10px 14px; border-radius: 10px; text-decoration: none; color: var(--text); background: var(--surface); border: 1px solid var(--border); font-size: 0.9rem; }
.more li a:hover { border-color: var(--accent); color: var(--accent); }
.more .all { color: var(--accent); text-decoration: none; font-weight: 600; font-size: 0.9rem; }
</style>
