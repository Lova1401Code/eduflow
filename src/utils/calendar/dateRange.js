/** Parse "YYYY-MM-DD" as local date (avoids UTC shift). */
export function parseIsoDate(iso) {
  if (!iso) return null
  const [y, m, d] = iso.split('-').map(Number)
  if (!y || !m || !d) return null
  return new Date(y, m - 1, d)
}

export function toIsoDate(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function eachDayInclusive(startIso, endIso) {
  const start = parseIsoDate(startIso)
  const end = parseIsoDate(endIso || startIso)
  if (!start || !end) return []

  const from = start <= end ? start : end
  const to = start <= end ? end : start
  const days = []
  const cursor = new Date(from)

  while (cursor <= to) {
    days.push(toIsoDate(cursor))
    cursor.setDate(cursor.getDate() + 1)
  }

  return days
}

export function shiftMonth({ year, month }, delta) {
  const date = new Date(year, month + delta, 1)
  return { year: date.getFullYear(), month: date.getMonth() }
}

export function formatMonthLabel(year, month) {
  return new Date(year, month, 1).toLocaleDateString('fr-FR', {
    month: 'long',
    year: 'numeric',
  })
}
