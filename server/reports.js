import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { reportOptions } from '../src/service-profile.js'

const minute = 60_000
const cooldown = 15 * minute
const maxPerMinute = 60

// Single Node instance, one small file per service. Only minute totals go to disk.
// Browser-generated, service-specific random tokens expire from memory after 15 minutes.
export function createReports(dir = process.env.DATA_DIR || fileURLToPath(new URL('./data/', import.meta.url))) {
  const directory = path.join(dir, 'reports')
  const services = new Map()

  function current(site, now) {
    const file = path.join(directory, site.slug + '.json')
    if (!services.has(site.slug)) {
      let buckets = {}
      try {
        buckets = JSON.parse(readFileSync(file, 'utf8'))
      } catch (error) {
        if (error.code !== 'ENOENT') throw error
      }
      services.set(site.slug, { buckets, tokens: new Map(), file })
    }
    const data = services.get(site.slug)
    const minuteId = Math.floor(now / minute)
    for (const key of Object.keys(data.buckets)) {
      if (Number(key) <= minuteId - 60 || Number(key) > minuteId) delete data.buckets[key]
    }
    for (const [token, until] of data.tokens) {
      if (until <= now) data.tokens.delete(token)
    }
    return data
  }

  function summary(site, now = Date.now()) {
    const { buckets } = current(site, now)
    const counts = {}
    let total = 0
    for (const bucket of Object.values(buckets)) {
      for (const [key, count] of Object.entries(bucket)) {
        counts[key] = (counts[key] ?? 0) + count
        total += count
      }
    }
    return { total, counts }
  }

  function submit(site, symptom, token, now = Date.now()) {
    if (!reportOptions(site).includes(symptom) || typeof token !== 'string' || !/^[a-f0-9]{32}$/.test(token)) {
      return 400
    }
    const { buckets, tokens, file } = current(site, now)
    if (tokens.has(token)) return 409
    const key = Math.floor(now / minute)
    const bucket = buckets[key] ?? {}
    if (Object.values(bucket).reduce((sum, count) => sum + count, 0) >= maxPerMinute) return 429
    const next = { ...bucket, [symptom]: (bucket[symptom] ?? 0) + 1 }
    mkdirSync(directory, { recursive: true })
    writeFileSync(file + '.tmp', JSON.stringify({ ...buckets, [key]: next }))
    renameSync(file + '.tmp', file)
    buckets[key] = next
    tokens.set(token, now + cooldown)
    return 201
  }

  return { summary, submit }
}

export async function receiveReport(req, site, reports) {
  if (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin') return 403
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') return 415
  let raw = ''
  for await (const chunk of req) {
    if (raw.length + chunk.length > 256) return 413
    raw += chunk
  }
  let payload
  try {
    payload = JSON.parse(raw)
  } catch {
    return 400
  }
  if (!payload || Object.keys(payload).some((key) => !['symptom', 'token'].includes(key))) return 400
  return reports.submit(site, payload.symptom, payload.token)
}
