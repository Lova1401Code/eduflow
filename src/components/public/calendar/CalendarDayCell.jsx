import { cn } from '@/utils/cn'
import { getCellTintClass } from '@/utils/calendar'
import { CalendarEventChip } from './CalendarEventChip'

const MAX_VISIBLE = 2

export function CalendarDayCell({ day, events = [] }) {
  const tint = getCellTintClass(events)
  const visible = events.slice(0, MAX_VISIBLE)
  const overflow = events.length - visible.length

  return (
    <div
      className={cn(
        'flex min-h-[4.5rem] flex-col gap-1 border border-slate-200 p-1.5 sm:min-h-[6.5rem] sm:p-2',
        day.inCurrentMonth ? 'bg-white' : 'bg-slate-50/80',
        tint && day.inCurrentMonth && tint
      )}
    >
      <span
        className={cn(
          'text-xs font-semibold sm:text-sm',
          day.inCurrentMonth ? 'text-slate-800' : 'text-slate-400'
        )}
      >
        {day.day}
      </span>

      <div className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-hidden">
        {visible.map((evt) => (
          <CalendarEventChip key={`${evt.id}-${day.iso}`} event={evt} />
        ))}
        {overflow > 0 && (
          <span className="text-[10px] font-medium text-slate-500 sm:text-xs">
            +{overflow}
          </span>
        )}
      </div>
    </div>
  )
}
