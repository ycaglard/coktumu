<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { reportOptions, symptoms } from '../service-profile.js'
import { useInitialSnapshot } from '../check.js'

const props = defineProps({ site: { type: Object, required: true } })
const options = reportOptions(props.site)
const endpoint = '/api/reports/' + props.site.slug
const summary = ref(useInitialSnapshot()?.reports ?? null)
const selected = ref('')
const message = ref('')
const sending = ref(false)
const storageKey = 'report:' + props.site.slug
let tokenUntil = 0
let token
let refresh
let timer

function anonymousToken() {
  if (tokenUntil > Date.now()) return token
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey))
    if (saved?.until > Date.now() && /^[a-f0-9]{32}$/.test(saved.token)) return saved.token
  } catch { /* Storage may be unavailable in private browsing. */ }
  tokenUntil = Date.now() + 15 * 60_000
  token = Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('')
  try {
    localStorage.setItem(storageKey, JSON.stringify({ token, until: tokenUntil }))
  } catch { /* The in-memory token still prevents repeat clicks. */ }
  return token
}

async function update() {
  if (sending.value || document.hidden) return
  refresh?.abort()
  const controller = new AbortController()
  refresh = controller
  try {
    const response = await fetch(endpoint, { signal: AbortSignal.any([controller.signal, AbortSignal.timeout(10000)]) })
    if (!response.ok) throw new Error()
    const result = await response.json()
    if (!controller.signal.aborted) summary.value = result
  } catch {
    if (!controller.signal.aborted) summary.value = null
  }
}

async function submit() {
  if (sending.value || !selected.value) return
  sending.value = true
  refresh?.abort()
  message.value = ''
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ symptom: selected.value, token: anonymousToken() }),
      signal: AbortSignal.timeout(10000),
    })
    if (response.status === 429) {
      message.value = 'Çok sayıda bildirim var. Bir dakika sonra tekrar deneyin.'
      return
    }
    if (!response.ok && response.status !== 409) throw new Error()
    summary.value = await response.json()
    selected.value = ''
    message.value = response.status === 409
      ? 'Bu hizmet için son 15 dakikada bildirim yaptınız.'
      : 'Teşekkürler, bildiriminiz kaydedildi.'
  } catch {
    message.value = 'Bildirim doğrulanamadı. Lütfen tekrar deneyin.'
  } finally {
    sending.value = false
  }
}

onMounted(() => {
  if (!summary.value) update()
  timer = setInterval(update, 60_000)
  document.addEventListener('visibilitychange', update)
})
onUnmounted(() => {
  clearInterval(timer)
  refresh?.abort()
  document.removeEventListener('visibilitychange', update)
})
</script>

<template>
  <section class="reports">
    <h2>Son 1 saatte kullanıcı bildirimleri</h2>
    <p v-if="!summary">Bildirim sayısı şu anda alınamıyor.</p>
    <p v-else-if="!summary.total">Henüz bildirim yok.</p>
    <template v-else>
      <p><strong>{{ summary.total }} bildirim</strong></p>
      <ul>
        <li v-for="key in Object.keys(summary.counts)" :key="key">{{ symptoms[key] }} · {{ summary.counts[key] }}</li>
      </ul>
    </template>
    <p class="note">Kullanıcı bildirimleri tek başına genel bir kesintiyi doğrulamaz.</p>
    <form @submit.prevent="submit">
      <label for="symptom">{{ site.name }} ile hangi sorunu yaşıyorsunuz?</label>
      <select id="symptom" v-model="selected" :disabled="sending" required>
        <option disabled value="">Sorun seçin</option>
        <option v-for="key in options" :key="key" :value="key">{{ symptoms[key] }}</option>
      </select>
      <button type="submit" :disabled="sending || !selected">{{ sending ? 'Gönderiliyor…' : 'Anonim bildir' }}</button>
    </form>
    <p role="status">{{ message }}</p>
  </section>
</template>

<style scoped>
.reports { padding: 20px; border: 1px solid var(--border); border-radius: 16px; background: var(--surface); }
h2 { margin: 0; font-size: 1.15rem; }
p { margin: 8px 0; }
.note, [role=status] { color: var(--muted); font-size: .88rem; }
[role=status]:empty { margin: 0; }
ul { display: flex; flex-wrap: wrap; gap: 10px; list-style: none; padding: 0; }
li { background: var(--bg); border-radius: 8px; padding: 6px 10px; }
form { margin-top: 18px; display: flex; flex-wrap: wrap; gap: 10px; }
label { width: 100%; font-weight: 600; }
select, button { border: 1px solid var(--border); border-radius: 10px; font: inherit; padding: 10px; min-height: 44px; }
select { flex: 1; background: var(--bg); color: var(--text); }
button { background: var(--text); color: var(--surface); cursor: pointer; }
button:disabled { opacity: .55; cursor: default; }
</style>
