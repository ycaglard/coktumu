// Stores one sample per site per scheduled check, and summarises the last 24 hours / recent outages.
// Zero dependencies: a JSON file (server/data/history.json). Fine for ~hundreds of sites; move to SQLite if it grows.
import { readFileSync, writeFileSync, renameSync, mkdirSync } from 'node:fs'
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

export function load() {
  try {
    data = JSON.parse(readFileSync(file, 'utf8'))
  } catch {
    data = {}
  }
}

export function save() {
  if (!dirty) return
  const cutoff = now() - KEEP_S
  for (const slug of Object.keys(data)) data[slug] = data[slug].filter((s) => s[0] >= cutoff)
  mkdirSync(dir, { recursive: true })
  const tmp = `${file}.tmp`
  writeFileSync(tmp, JSON.stringify(data))
  renameSync(tmp, file) // atomic: a crash mid-write can't corrupt the file
  dirty = false
}

export function record(slug, ok, ms) {
  ;(data[slug] ??= []).push([now(), ok ? 1 : 0, ms ?? null])
  dirty = true
}

export function summary(slug) {
  const samples = data[slug] || []
  const t = now()
  const from = t - BUCKETS * BUCKET_S

  const counts = Array.from({ length: BUCKETS }, () => [0, 0]) // [up, down] per bucket
  let up = 0
  let total = 0
  for (const [ts, ok] of samples) {
    if (ts < from) continue
    counts[Math.min(BUCKETS - 1, Math.floor((ts - from) / BUCKET_S))][ok ? 0 : 1]++
    total++
    if (ok) up++
  }
  const buckets = counts.map(([u, d]) => (!u && !d ? 'none' : !d ? 'up' : d >= u ? 'down' : 'partial'))

  // Outages: runs of consecutive failed samples (>= MIN_OUTAGE_SAMPLES), over the whole retention window.
  const outages = []
  let run = null
  const close = (endTs) => {
    if (run && run.n >= MIN_OUTAGE_SAMPLES) {
      const to = endTs ?? t
      outages.push({ from: run.from, to, minutes: Math.max(1, Math.round((to - run.from) / 60)), ongoing: endTs === null })
    }
    run = null
  }
  for (const [ts, ok] of samples) {
    if (!ok) {
      run ??= { from: ts, n: 0 }
      run.n++
    } else close(ts)
  }
  close(null)

  return {
    from,
    bucketSeconds: BUCKET_S,
    buckets,
    uptime24h: total ? Math.round((up / total) * 1000) / 10 : null,
    samples24h: total,
    coverageHours: samples.length ? Math.round(((t - samples[0][0]) / 3600) * 10) / 10 : 0,
    outages: outages.slice(-5).reverse(),
  }
}
