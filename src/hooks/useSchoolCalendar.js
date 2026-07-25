import { useEffect, useMemo, useState } from 'react'
import { publicService } from '@/services/publicService'
import {
  CALENDAR_TYPES,
  buildMonthGrid,
  formatMonthLabel,
  initialCursorFromEvents,
  mapEventsToDays,
  parseIsoDate,
  shiftMonth,
} from '@/utils/calendar'

export function useSchoolCalendar() {
  const [loading, setLoading] = useState(true)
  const [yearLabel, setYearLabel] = useState('')
  const [events, setEvents] = useState([])
  const [cursor, setCursor] = useState(null)
  const [selectedEventId, setSelectedEventId] = useState(null)

  useEffect(() => {
    let cancelled = false

    publicService.getCalendar().then((data) => {
      if (cancelled) return
      const list = data?.events ?? []
      setYearLabel(data?.year ?? '')
      setEvents(list)
      setCursor(initialCursorFromEvents(list, data?.year))
      setLoading(false)
    })

    return () => {
      cancelled = true
    }
  }, [])

  const sortedEvents = useMemo(
    () => [...events].sort((a, b) => a.date.localeCompare(b.date)),
    [events]
  )

  const eventsByDay = useMemo(() => mapEventsToDays(events), [events])

  const days = useMemo(() => {
    if (!cursor) return []
    return buildMonthGrid(cursor.year, cursor.month)
  }, [cursor])

  const monthLabel = cursor
    ? formatMonthLabel(cursor.year, cursor.month)
    : ''

  function goPrev() {
    setCursor((prev) => (prev ? shiftMonth(prev, -1) : prev))
  }

  function goNext() {
    setCursor((prev) => (prev ? shiftMonth(prev, 1) : prev))
  }

  function goToEvent(event) {
    const date = parseIsoDate(event.date)
    if (!date) return
    setCursor({ year: date.getFullYear(), month: date.getMonth() })
    setSelectedEventId(event.id)
  }

  return {
    loading,
    yearLabel,
    monthLabel,
    days,
    events: sortedEvents,
    eventsByDay,
    selectedEventId,
    goPrev,
    goNext,
    goToEvent,
    types: CALENDAR_TYPES,
  }
}
