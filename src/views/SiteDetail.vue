<script setup>
import { computed, reactive, ref, watch, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { findSite, findCategory, categoryPath, sitePath, related } from '../sites.js'
import { check, loadHistory, newState, label, host, useInitialSnapshot, useStatusExpiry } from '../check.js'
import OutageReports from '../components/OutageReports.vue'
import { question, measurementScope } from '../service-profile.js'
import { faqFor } from '../service-guides.js'
import NotFound from './NotFound.vue'
import SiteIcon from '../components/SiteIcon.vue'

const route = useRoute()
const site = computed(() => findSite(route.params.slug))
const category = computed(() => (site.value ? findCategory(site.value.category) : null))
const faq = computed(() => (site.value ? faqFor(site.value) : []))
const others = computed(() => (site.value ? related(site.value, 6) : []))

const initial = useInitialSnapshot()
const state = reactive(newState(initial?.observations[site.value?.slug]))
const history = ref(initial?.history ?? null)
useStatusExpiry(() => [state])

let refresh
function run() {
  refresh?.abort()
  if (!site.value) return
  const { slug } = site.value
  refresh = new AbortController()
  const { signal } = refresh
  check(slug, state, signal)
  loadHistory(slug, signal).then((summary) => {
    if (!signal.aborted && summary) history.value = summary
  })
}

onMounted(() => {
  if (!state.checkedAt || state.status === 'stale') run()
})
watch(() => site.value?.slug, () => {
  Object.assign(state, newState())
  history.value = null
  run()
})
onUnmounted(() => refresh?.abort())

const BUCKET_LABELS = { up: 'Yanıt verdi', down: 'Sunucu hatası', partial: 'Kısmi sorun', none: 'Kesin sonuç yok' }
const timeZone = 'Europe/Istanbul'
const timeFormat = new Intl.DateTimeFormat('tr-TR', { timeZone, hour: '2-digit', minute: '2-digit' })
const dateFormat = new Intl.DateTimeFormat('tr-TR', {
  timeZone, day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit',
})
const bucketTitle = (i) => {
  const h = history.value
  const t = timeFormat.format((h.from + i * h.bucketSeconds) * 1000)
  return `${t} · ${BUCKET_LABELS[h.buckets[i]]}`
}
const fmtDate = (sec) => dateFormat.format(sec * 1000)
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
      <SiteIcon :site="site" :size="56" />
      <h1>{{ question(site) }}</h1>
      <p class="status" role="status">
        <span class="dot"></span>
        <template v-if="state.status === 'up'">{{ host(site.url) }} son kontrolde izleme sunucumuza yanıt verdi.</template>
        <template v-else-if="state.status === 'down'">{{ host(site.url) }} art arda sunucu hatası verdi.</template>
        <template v-else-if="state.status === 'stale'">Son gözlem güncel değil.</template>
        <template v-else-if="state.pending && !state.checkedAt">Kontrol ediliyor…</template>
        <template v-else>Güncel durum doğrulanamadı.</template>
      </p>
      <time v-if="state.checkedAt" class="observed" :datetime="state.checkedAt">Son kontrol: {{ dateFormat.format(new Date(state.checkedAt)) }} TSİ</time>
      <p v-else class="observed">Henüz doğrulanmış kontrol zamanı yok.</p>
      <p class="info">
        <span class="badge">{{ label[state.status] }}</span>
        <span v-if="state.code">HTTP {{ state.code }}</span>
        <span v-if="state.ms !== null">{{ state.ms }} ms</span>
      </p>
      <button :disabled="state.pending" @click="run">{{ state.pending ? 'Kontrol ediliyor…' : 'Yeniden kontrol et' }}</button>
      <p class="monitoring">{{ measurementScope(site) }}</p>
    </article>

    <OutageReports :key="site.slug" :site="site" />

    <section class="history">
      <h2>{{ site.name }} son 24 saat</h2>
      <div class="history-availability">
        <template v-if="history?.uptime24h != null">
          <p class="uptime"><strong>%{{ history.uptime24h }}</strong> erişilebilirlik <small>({{ history.samples24h }} kesin sonuç)</small></p>
          <div class="bars" role="img" :aria-label="`Son 24 saatte kesin sonuç veren kontrollerde %${history.uptime24h} erişilebilirlik`">
            <i v-for="(b, i) in history.buckets" :key="i" :class="b" :title="bucketTitle(i)"></i>
          </div>
          <div class="axis"><span>24 saat önce</span><span>{{ fmtDate(history.asOf) }} itibarıyla</span></div>
        </template>
        <p v-else class="muted">Son 24 saat için kesin sonuç veren kontrol kaydı yok.</p>
        <p v-if="history?.unknown24h" class="muted">{{ history.unknown24h }} sonuç belirsizdi ve orana dahil edilmedi.</p>
      </div>
      <h3>Son kesintiler</h3>
      <p class="muted">Son 7 günde en az iki ardışık sunucu hatasıyla doğrulanan son 5 olay. Saatler TSİ, süreler yaklaşık.</p>
      <ul v-if="history?.outages.length" class="outages">
        <li v-for="o in history.outages" :key="o.from">
          <b>{{ fmtDate(o.from) }} · {{ fmtMin(o.minutes) }}</b>
          <ol>
            <li>{{ fmtDate(o.from) }} · İlk sunucu hatası gözlendi.</li>
            <li v-if="o.confirmedAt">{{ fmtDate(o.confirmedAt) }} · İkinci kontrol hatayı doğruladı.</li>
            <li v-if="o.failedChecks > 2">{{ fmtDate(o.lastFailure) }} · Son hata kaydedildi ({{ o.failedChecks }} başarısız kontrol).</li>
            <li v-if="o.recovered">{{ fmtDate(o.to) }} · Sunucu yeniden yanıt verdi.</li>
            <li v-else-if="o.ongoing">Son kontrolde sorun sürüyordu.</li>
            <li v-else>Ölçüm kesintisi veya belirsiz sonuç nedeniyle bitişi doğrulanamadı.</li>
          </ol>
        </li>
      </ul>
      <p v-else-if="!history || !history.samples24h" class="muted">Yakın dönem için yeterli ölçüm yok.</p>
      <p v-else class="muted">Mevcut ölçümlerde doğrulanmış kesinti kaydı yok.</p>
      <template v-if="history?.periods?.length">
        <h3>30 ve 90 günlük erişim geçmişi</h3>
        <p class="muted">Bugün hariç, Türkiye saatine göre. Kesin sonuçlar dönemin en az %95’ini kapsadığında istatistikler gösterilir.</p>
        <div class="periods">
          <section v-for="p in history.periods" :key="p.days">
            <h4>Son {{ p.days }} gün</h4>
            <small>{{ p.start }} – {{ p.end }}</small>
            <p>Ölçüm kapsamı %{{ p.coverage }} · {{ p.samples }} kesin, {{ p.unknown }} belirsiz sonuç</p>
            <template v-if="p.availability != null">
              <strong>%{{ p.availability }} erişilebilirlik</strong>
              <p>{{ p.incidents }} doğrulanmış kesinti</p>
              <p v-if="p.meanMs != null">Ortalama yanıt süresi {{ p.meanMs }} ms</p>
            </template>
            <p v-else class="muted">Yeterli veri bekleniyor.</p>
          </section>
        </div>
        <small>Erişilebilirlik, kesin HTTP kontrollerinde başarılı yanıtların oranıdır. Yanıt süresi yalnızca başarılı kontrollerden hesaplanır. Kesintiler ikinci hata gününde sayılır.</small>
      </template>
    </section>

    <section class="faq">
      <h2>{{ site.name }} açılmıyorsa ne yapabilirsiniz?</h2>
      <div v-for="f in faq" :key="f.q" class="qa">
        <h3>{{ f.q }}</h3>
        <p>{{ f.a }}</p>
      </div>
      <a v-if="site.slug === 'netflix-tr'" href="https://help.netflix.com/tr/is-netflix-down">Netflix resmî hizmet durumu</a>
      <a v-if="site.slug === 'chatgpt'" href="https://status.openai.com/">OpenAI resmî hizmet durumu</a>
    </section>

    <section class="about">
      <h2>{{ site.name }} nedir?</h2>
      <p>{{ site.description }}</p>
      <a :href="site.url" target="_blank" rel="noopener">{{ host(site.url) }} adresine git →</a>
    </section>

    <section v-if="others.length" class="more">
      <h2>{{ category.name }} kategorisindeki diğer siteler</h2>
      <ul>
        <li v-for="o in others" :key="o.slug"><RouterLink :to="sitePath(o)">{{ question(o) }}</RouterLink></li>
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
.panel :deep(.favicon) { border-radius: 14px; background: var(--bg); padding: 6px; }
h1 { margin: 12px 0 8px; font-size: clamp(1.6rem, 5vw, 2.2rem); letter-spacing: -0.03em; }
.observed { display: block; font-size: .95rem; margin: 8px 0 0; font-weight: 600; }
.faq a { color: var(--accent); overflow-wrap: anywhere; }
.status { overflow-wrap: anywhere; display: inline-flex; align-items: center; gap: 10px; margin: 0; font-size: 1.1rem; font-weight: 600; }
.dot { flex: none; width: 12px; height: 12px; border-radius: 50%; background: var(--wait); box-shadow: 0 0 0 4px var(--wait-bg); }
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
.monitoring { margin: 12px 0 0; color: var(--muted); font-size: .85rem; }

.history { padding: 20px; background: var(--surface); border: 1px solid var(--border); border-radius: 16px; }
.history-availability { min-height: 112px; }
.uptime { margin: 0 0 12px; font-size: 1.05rem; }
.uptime strong { font-size: 1.6rem; letter-spacing: -0.02em; }
.uptime small { color: var(--muted); }
.bars { display: grid; grid-template-columns: repeat(48, 1fr); gap: 2px; height: 34px; }
.bars i { border-radius: 3px; background: var(--border); }
.bars i.up { background: var(--up); }
.bars i.down { background: var(--down); }
.bars i.partial { background: var(--wait); }
.axis { display: flex; justify-content: space-between; margin-top: 6px; font-size: 0.75rem; color: var(--muted); }
.periods { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 230px), 1fr)); gap: 12px; margin-bottom: 12px; }
.periods section { border: 1px solid var(--border); padding: 14px; border-radius: 12px; }
.periods h4 { margin: 0 0 4px; }
.periods p { margin: 8px 0; }
.outages ol { padding-left: 20px; margin-bottom: 12px; }
.outages { margin: 0; overflow-wrap: anywhere; padding-left: 20px; line-height: 1.8; }

.about p, .qa p { color: var(--muted); line-height: 1.7; margin: 0 0 12px; }
.about a { color: var(--accent); text-decoration: none; font-weight: 500; }

.qa h3 { margin: 16px 0 4px; }
.qa p { margin: 0; }

.more ul { list-style: none; padding: 0; margin: 0 0 12px; display: grid; gap: 8px; grid-template-columns: repeat(auto-fill, minmax(min(220px, 100%), 1fr)); }
.more li a { display: block; padding: 10px 14px; border-radius: 10px; text-decoration: none; color: var(--text); background: var(--surface); border: 1px solid var(--border); font-size: 0.9rem; }
.more li a:hover { border-color: var(--accent); color: var(--accent); }
.more .all { color: var(--accent); text-decoration: none; font-weight: 600; font-size: 0.9rem; }
</style>
