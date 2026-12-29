import { inject, onMounted, onUnmounted } from 'vue'

export const initialSnapshotKey = Symbol('initial status snapshot')
export const useInitialSnapshot = () => inject(initialSnapshotKey, () => null)()

export const label = {
  up: 'Yanıt veriyor',
  down: 'Sunucu hatası',
  unknown: 'Bilinmiyor',
  stale: 'Güncel değil',
}
export const host = (url) => new URL(url).hostname.replace(/^www\./, '')
export const favicon = (url) => `https://www.google.com/s2/favicons?domain=${host(url)}&sz=64`

export function newState(observation) {
  return {
    status: observation?.status ?? 'unknown',
    ms: observation?.ms ?? null,
    code: observation?.code ?? null,
    checkedAt: observation?.checkedAt ?? null,
    expiresAt: observation?.expiresAt ?? null,
    pending: false,
  }
}

export function useStatusExpiry(getStates) {
  let timer
  function expire() {
    const now = Date.now()
    for (const state of getStates()) {
      if (state.expiresAt !== null && now >= state.expiresAt) {
        state.status = 'stale'
        state.code = state.ms = state.expiresAt = null
      }
    }
  }
  onMounted(() => {
    expire()
    timer = setInterval(expire, 5_000)
  })
  onUnmounted(() => clearInterval(timer))
}

export function statusCounts(items) {
  const counts = { up: 0, down: 0, unknown: 0 }
  for (const { status } of items) {
    if (status === 'up' || status === 'down') counts[status]++
    else counts.unknown++
  }
  return counts
}

export function statusSummary(items) {
  const { up, down, unknown } = statusCounts(items)
  if (up === items.length && up > 0) return 'Tüm siteler son kontrolde yanıt verdi.'
  const parts = []
  if (up) parts.push(`${up} site yanıt verdi`)
  if (down) parts.push(`${down} site sunucu hatası verdi`)
  if (unknown) parts.push(`${unknown} sitenin güncel durumu bilinmiyor`)
  return parts.join(' · ')
}

// Keep the previous observation visible while refreshing. Aborted checks cannot
// write into the state for a new route or a newer request.
const activeChecks = new WeakMap()

export async function check(slug, state, signal) {
  if (signal.aborted) return
  const request = {}
  activeChecks.set(state, request)
  state.pending = true
  const isCurrent = () => !signal.aborted && activeChecks.get(state) === request
  try {
    const res = await fetch(`/api/check/${slug}`, {
      signal: AbortSignal.any([signal, AbortSignal.timeout(25_000)]),
    })
    if (!res.ok) throw new Error(`API ${res.status}`)
    const data = await res.json()
    if (data.slug !== slug || !['up', 'down', 'unknown'].includes(data.status)) {
      throw new Error('Invalid check result')
    }
    if (isCurrent()) Object.assign(state, newState(data))
  } catch {
    if (isCurrent()) Object.assign(state, newState())
  } finally {
    if (activeChecks.get(state) === request) {
      state.pending = false
      activeChecks.delete(state)
    }
  }
}

export async function loadHistory(slug, signal) {
  try {
    const res = await fetch(`/api/history/${slug}`, {
      signal: AbortSignal.any([signal, AbortSignal.timeout(10_000)]),
    })
    return res.ok ? await res.json() : null
  } catch {
    return null
  }
}

export async function loadScheduledStatuses(items, signal, categorySlug) {
  const url = categorySlug ? `/api/status?category=${encodeURIComponent(categorySlug)}` : '/api/status'
  try {
    const res = await fetch(url, { signal: AbortSignal.any([signal, AbortSignal.timeout(10_000)]) })
    if (!res.ok) return
    const { observations } = await res.json()
    if (signal.aborted) return
    for (const item of items) {
      const observation = observations[item.slug]
      if (observation && !item.pending &&
          (!item.checkedAt || observation.checkedAt > item.checkedAt)) {
        Object.assign(item, newState(observation))
      }
    }
  } catch {
    // Keep the initial observation until it expires when the snapshot is unavailable.
  }
}

export async function checkMany(items, signal, concurrency = 8) {
  const queue = [...items]
  await Promise.all(
    Array.from({ length: Math.min(concurrency, queue.length) }, async () => {
      while (queue.length && !signal.aborted) {
        const state = queue.shift()
        await check(state.slug, state, signal)
      }
    }),
  )
}
