import test from 'node:test'
import assert from 'node:assert/strict'
import { aggregate, windows, prune } from '../server/reliability.js'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'

const day = 86400
const today = Date.parse('2026-12-29T21:00:00Z') / 1000

test('full windows exclude today, deduplicate, count incidents once and omit unknown latency', () => {
  const series = { days: {} }
  for (let ts = today - 91 * day; ts < today; ts += 300) {
    const status = ts === today - day - 600 ? 'unknown'
      : ts >= today - day - 300 && ts <= today - day + 300 ? 'down' : 'up'
    aggregate(series, [ts, status, status === 'up' ? 125 : 900], 300)
    aggregate(series, [ts, 'up', 500], 300)
  }
  aggregate(series, [today, 'up', 800], 300)
  prune(series, today)
  assert.equal(Object.keys(series.days).length, 91)
  const [month, quarter] = windows(series, today)
  assert.equal(month.end, '2026-12-29')
  assert.equal(month.start, '2026-11-30')
  assert.equal(month.samples, 30 * 288 - 1)
  assert.equal(quarter.samples, 90 * 288 - 1)
  assert.equal(month.meanMs, 125)
  assert.equal(month.availability, 99.97)
  assert.equal(quarter.unknown, 1)
  assert.equal(quarter.incidents, 1)
})

test('gaps and inconclusive checks break incident runs and suppress sparse statistics', () => {
  const series = { days: {} }
  for (const [offset, status] of [[1200, 'down'], [600, 'down'], [300, 'unknown'], [60, 'down']]) {
    aggregate(series, [today - offset, status, null], 300)
  }
  assert.equal(Object.values(series.days)[0].incidents, 0)
  for (const period of windows(series, today)) {
    assert.equal(period.samples, 3)
    assert.equal(period.availability, null)
    assert.equal(period.incidents, null)
    assert.equal(period.meanMs, null)
  }
})

test('daily totals survive raw sample expiry and restart without double counting', async t => {
  const dir = await mkdtemp(path.join(tmpdir(), 'daily-'))
  const previous = process.env.DATA_DIR
  process.env.DATA_DIR = dir
  t.after(async () => {
    if (previous === undefined) delete process.env.DATA_DIR
    else process.env.DATA_DIR = previous
    await rm(dir, { recursive: true, force: true })
  })
  const history = await import('../server/history.js')
  history.load()
  for (const days of [20, 2]) history.record({
    slug: 'instagram', status: 'up', checkedAt: new Date(Date.now() - days * day * 1000).toISOString(), ms: 100, code: 200,
  })
  history.save()
  history.load()
  const summary = history.summary('instagram', 600000)
  assert.equal(summary.periods[0].samples, 2)
  assert.ok(summary.coverageHours < 72)
})
