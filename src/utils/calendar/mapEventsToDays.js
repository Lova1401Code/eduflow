import { eachDayInclusive } from './dateRange'

/**
 * Indexes calendar events by ISO day (expands date ranges).
 * @returns {Map<string, object[]>}
 */
export function mapEventsToDays(events = []) {
  const byDay = new Map()

  for (const event of events) {
    const days = eachDayInclusive(event.date, event.endDate)
    for (const iso of days) {
      const list = byDay.get(iso)
      if (list) list.push(event)
      else byDay.set(iso, [event])
    }
  }

  return byDay
}

/** Initial cursor from the earliest event date, fallback Sept of start year. */
export function initialCursorFromEvents(events = [], yearLabel = '') {
  if (events.length > 0) {
    const sorted = [...events].sort((a, b) => a.date.localeCompare(b.date))
    const [y, m] = sorted[0].date.split('-').map(Number)
    return { year: y, month: m - 1 }
  }

  const startYear = Number.parseInt(String(yearLabel).slice(0, 4), 10)
  if (!Number.isNaN(startYear)) {
    return { year: startYear, month: 8 }
  }

  const now = new Date()
  return { year: now.getFullYear(), month: now.getMonth() }
}
