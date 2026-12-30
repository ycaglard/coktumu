// Samples use [epoch seconds, status, latency, HTTP code]. Legacy 0/1 samples stay on disk until expiry.
// Zero dependencies: a JSON file (server/data/history.json). Fine for ~hundreds of sites; move to SQLite if it grows.
import { readFileSync, writeFileSync, renameSync, mkdirSync } from 'node:fs'
import { aggregate, windows, prune } from './reliability.js'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// DATA_DIR lets production point this at a persistent disk (e.g. /var/data on Render).
const dir = process.env.DATA_DIR || path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'data')
const file = path.join(dir, 'history.json')

const KEEP_S = 7 * 86400 // retention
const BUCKET_S = 30 * 60 // one bar segment = 30 minutes
const BUCKETS = 48 // 24 hours
const MIN_OUTAGE_SAMPLES = 2 // a single failed sample is treated as a blip, not an outage

const now = () => Math.floor(Date.now() / 1000)

let data = {} // slug -> [[unixSeconds, ok(1|0), ms|null], ...] (oldest first)
let dirty = false
let daily = {}
let interval = 300
function accumulate(slug, sample) {
  if (Array.isArray(sample)) aggregate(daily[slug] ??= { days: {} }, sample, interval)
}

export function load(intervalSeconds = 300) {
  interval = intervalSeconds
  try {
    const saved = JSON.parse(readFileSync(file, 'utf8'))
    daily = saved?._daily ?? {}
    delete saved?._daily
    data = saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {}
  } catch {
    data = {}
    daily = {}
  }
  for (const [slug, rows] of Object.entries(data)) {
    if (Array.isArray(rows)) for (const sample of rows) accumulate(slug, sample)
  }
}

export function save() {
  if (!dirty) return
  const cutoff = now() - KEEP_S
  for (const slug of Object.keys(data)) data[slug] = (Array.isArray(data[slug]) ? data[slug] : []).filter((s) => Array.isArray(s) && s[0] >= cutoff)
  mkdirSync(dir, { recursive: true })
  const tmp = `${file}.tmp`
  for (const series of Object.values(daily)) prune(series, now())
  writeFileSync(tmp, JSON.stringify({ ...data, _daily: daily }))
  renameSync(tmp, file) // atomic: a crash mid-write can't corrupt the file
  dirty = false
}

export function record(observation) {
  const { slug, status, ms, code, checkedAt } = observation
  const ts = Date.parse(checkedAt) / 1000
  if (!Array.isArray(data[slug])) data[slug] = []
  const samples = data[slug]
  if ((samples.at(-1)?.[0] ?? 0) >= ts) return
  samples.push([ts, status, ms, code])
  accumulate(slug, samples.at(-1))
  dirty = true
}

const isClassified = (status) => ['up', 'down', 'unknown'].includes(status)
const samplesFor = (slug) => Array.isArray(data[slug]) ? data[slug] : []

export function latest(slug, nowMs, freshForMs) {
  const sample = samplesFor(slug).findLast((row) => Array.isArray(row) && Number.isFinite(row[0]) && isClassified(row[1]))
  if (!sample) return null
  const [ts, status, ms, code] = sample
  const checkedAt = new Date(ts * 1000).toISOString()
  const expiresAt = ts * 1000 + freshForMs
  if (nowMs >= expiresAt) return { status: 'stale', checkedAt }
  return { status, ms, code, checkedAt, expiresAt }
}

export function summary(slug, freshForMs, t = now()) {
  // Old boolean samples bundled together outcomes that now mean unknown.
  const samples = samplesFor(slug).filter((row) =>
    Array.isArray(row) && isClassified(row[1]) && row[0] >= t - KEEP_S && row[0] < t + 1,
  )
  const from = t - BUCKETS * BUCKET_S
  const maxGap = freshForMs / 1000
  const counts = Array.from({ length: BUCKETS }, () => [0, 0])
  let up = 0
  let total = 0
  let unknown = 0
  for (const [ts, status] of samples) {
    if (ts < from) continue
    if (status === 'unknown') {
      unknown++
      continue
    }
    counts[Math.min(BUCKETS - 1, Math.floor((ts - from) / BUCKET_S))][status === 'up' ? 0 : 1]++
    total++
    if (status === 'up') up++
  }
  const buckets = counts.map(([u, d]) => (!u && !d ? 'none' : !d ? 'up' : !u ? 'down' : 'partial'))

  // An unknown or a sampling gap ends the evidence for a continuous outage.
  // Only a timely positive sample confirms recovery.
  const outages = []
  let run = null
  function close(end, outcome) {
    if (run && run.n >= MIN_OUTAGE_SAMPLES) {
      outages.push({
        from: run.from,
        confirmedAt: run.confirmedAt,
        lastFailure: run.last,
        failedChecks: run.n,
        to: end,
        minutes: Math.max(1, Math.round((end - run.from) / 60)),
        ongoing: outcome === 'ongoing',
        recovered: outcome === 'recovered',
      })
    }
    run = null
  }

  for (const [ts, status] of samples) {
    if (run && ts - run.last >= maxGap) close(run.last, 'unknown')
    if (status === 'down') {
      run ??= { from: ts, n: 0 }
      run.last = ts
      run.n++
      if (run.n === MIN_OUTAGE_SAMPLES) run.confirmedAt = ts
    } else if (run) {
      if (status === 'up') close(ts, 'recovered')
      else close(run.last, 'unknown')
    }
  }
  if (run) {
    if (t - run.last < maxGap) close(Math.max(t, run.last), 'ongoing')
    else close(run.last, 'unknown')
  }

  return {
    from,
    asOf: t,
    bucketSeconds: BUCKET_S,
    buckets,
    uptime24h: total ? Math.round((up / total) * 1000) / 10 : null,
    samples24h: total,
    unknown24h: unknown,
    coverageHours: samples.length ? Math.max(0, Math.round(((t - samples[0][0]) / 3600) * 10) / 10) : 0,
    periods: windows(daily[slug], t),
    outages: outages.slice(-5).reverse(),
  }
}
