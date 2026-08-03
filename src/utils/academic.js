const toDate = (str) => new Date(str)

export function getActivePeriod(periods = [], date = new Date()) {
  const target = toDate(date)
  const current = periods.find((p) => p.start && p.end && target >= toDate(p.start) && target <= toDate(p.end))
  if (current) return current
  const ended = periods
    .filter((p) => p.end && target > toDate(p.end))
    .sort((a, b) => toDate(b.end) - toDate(a.end))
  return ended[0] || periods[0] || null
}

export function isInPeriod(dateStr, period) {
  if (!period?.start || !period?.end || !dateStr) return false
  const d = toDate(dateStr)
  return d >= toDate(period.start) && d <= toDate(period.end)
}
