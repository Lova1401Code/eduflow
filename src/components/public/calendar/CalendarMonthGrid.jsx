import { WEEKDAY_LABELS } from '@/utils/calendar'
import { CalendarDayCell } from './CalendarDayCell'

export function CalendarMonthGrid({ days, eventsByDay }) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-100">
        {WEEKDAY_LABELS.map((label) => (
          <div
            key={label}
            className="px-1 py-2 text-center text-[10px] font-semibold uppercase tracking-wide text-slate-600 sm:text-xs"
          >
            {label}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7">
        {days.map((day) => (
          <CalendarDayCell
            key={day.iso}
            day={day}
            events={eventsByDay.get(day.iso) ?? []}
          />
        ))}
      </div>
    </div>
  )
}
