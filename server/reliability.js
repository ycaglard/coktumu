// Completed Turkish calendar days (UTC+3 throughout the retention period).
const DAY = 86400
const localDay = ts => Math.floor((ts + 10800) / DAY)
const date = day => new Date(day * DAY * 1000).toISOString().slice(0, 10)

// Replay the seven-day raw buffer on migration. The watermark makes replay idempotent.
export function aggregate(series, [ts, status, ms], interval) {
  if (!Number.isFinite(ts) || ts <= (series.last ?? 0) || !['up', 'down', 'unknown'].includes(status)) return
  const day = localDay(ts)
  const row = series.days[day] ??= { up: 0, down: 0, unknown: 0, incidents: 0, latency: 0, timed: 0, covered: 0 }
  row[status]++
  if (status === 'up' && Number.isFinite(ms)) {
    row.latency += ms
    row.timed++
  }
  // Give each conclusive check at most one sampling interval, never credit gaps.
  if (status !== 'unknown') row.covered += Math.min(interval, ts - (series.last ?? 0))
  if (status !== 'down' || ts - series.last >= interval * 2) series.failures = 0
  series.failures = status === 'down' ? (series.failures ?? 0) + 1 : 0
  if (series.failures === 2) row.incidents++
  series.last = ts
}

export function windows(series, now) {
  const today = localDay(now)
  return [30, 90].map(days => {
    let up = 0, down = 0, unknown = 0, incidents = 0, latency = 0, timed = 0, covered = 0
    for (let day = today - days; day < today; day++) {
      const row = series?.days[day]
      if (!row) continue
      up += row.up
      down += row.down
      unknown += row.unknown
      incidents += row.incidents
      latency += row.latency
      timed += row.timed
      covered += Math.min(DAY, row.covered)
    }
    const samples = up + down
    const fraction = covered / (days * DAY)
    const ready = samples > 0 && fraction >= 0.95
    return {
      days, start: date(today - days), end: date(today - 1), samples, unknown,
      coverage: Math.floor(fraction * 1000) / 10,
      availability: ready ? Math.round(up / samples * 10000) / 100 : null,
      incidents: ready ? incidents : null,
      meanMs: ready && timed ? Math.round(latency / timed) : null,
    }
  })
}

export function prune(series, now) {
  for (const day of Object.keys(series.days)) {
    if (+day < localDay(now) - 90) delete series.days[day]
  }
}
