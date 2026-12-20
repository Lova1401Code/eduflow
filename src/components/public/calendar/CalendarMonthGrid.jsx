import { WEEKDAY_LABELS } from '@/utils/calendar'
import { CalendarDayCell } from './CalendarDayCell'

export function CalendarMonthGrid({ days, eventsByDay }) {
  return (
    <div className="overflow-hidden rounded-[2rem] bg-white shadow-md ring-1 ring-ink/5">
      <div className="grid grid-cols-7 border-b border-cream-deep bg-cream">
        {WEEKDAY_LABELS.map((label) => (
          <div
            key={label}
            className="px-1 py-3 text-center text-[10px] font-bold uppercase tracking-widest text-ink-soft sm:text-xs"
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
