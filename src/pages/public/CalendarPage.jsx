import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { CalendarEventList } from '@/components/public/calendar/CalendarEventList'
import { CalendarLegend } from '@/components/public/calendar/CalendarLegend'
import { CalendarMonthGrid } from '@/components/public/calendar/CalendarMonthGrid'
import { CalendarToolbar } from '@/components/public/calendar/CalendarToolbar'
import { useSchoolCalendar } from '@/hooks/useSchoolCalendar'

export default function CalendarPage() {
  const {
    loading,
    yearLabel,
    monthLabel,
    days,
    events,
    eventsByDay,
    selectedEventId,
    goPrev,
    goNext,
    goToEvent,
    types,
  } = useSchoolCalendar()

  if (loading) return <LoadingSpinner className="min-h-[50vh]" />

  return (
    <div>
      <section className="bg-slate-900 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold">Calendrier scolaire</h1>
          <p className="mt-3 text-slate-300">Année {yearLabel}</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <CalendarToolbar
              monthLabel={monthLabel}
              onPrev={goPrev}
              onNext={goNext}
            />
            <CalendarMonthGrid days={days} eventsByDay={eventsByDay} />
            <CalendarLegend types={types} />
          </div>
          <CalendarEventList
            events={events}
            selectedEventId={selectedEventId}
            onSelect={goToEvent}
          />
        </div>
      </section>
    </div>
  )
}
