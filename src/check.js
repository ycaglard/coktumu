import { reactive } from 'vue'

export const newState = () => reactive({ status: 'checking', ms: null, code: null, checkedAt: null })

export const label = { up: 'Çalışıyor', down: 'Çöktü', checking: 'Kontrol ediliyor', unknown: 'Bilinmiyor' }
export const host = (url) => new URL(url).hostname.replace(/^www\./, '')
export const favicon = (url) => `https://www.google.com/s2/favicons?domain=${host(url)}&sz=64`

// Asks the status server (server/index.js) for the real HTTP status of a site.
export async function check(slug, state) {
  state.status = 'checking'
  try {
    const res = await fetch(`/api/check/${slug}`, { signal: AbortSignal.timeout(25_000) })
    if (!res.ok) throw new Error(`API ${res.status}`)
    const data = await res.json()
    state.status = data.status
    state.ms = data.ms
    state.code = data.code
    state.checkedAt = new Date(data.checkedAt).toLocaleTimeString('tr-TR')
  } catch {
    // API unreachable: we can't tell, so don't claim the site is down
    state.status = 'unknown'
    state.ms = null
    state.checkedAt = new Date().toLocaleTimeString('tr-TR')
  }
}

// Recent history recorded by the server's scheduled checks (null when unavailable).
export async function loadHistory(slug) {
  try {
    const res = await fetch(`/api/history/${slug}`, { signal: AbortSignal.timeout(10_000) })
    return res.ok ? await res.json() : null
  } catch {
    return null
  }
}

// Runs checks with limited parallelism so the page doesn't fire 100+ requests at once.
export async function checkMany(entries, concurrency = 8) {
  const q = [...entries]
  await Promise.all(
    Array.from({ length: Math.min(concurrency, q.length) }, async () => {
      while (q.length) await check(...q.shift())
    }),
  )
}
