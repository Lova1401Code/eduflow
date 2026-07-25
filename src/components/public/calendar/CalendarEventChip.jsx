import { cn } from '@/utils/cn'
import { getCalendarType } from '@/utils/calendar'

export function CalendarEventChip({ event }) {
  const meta = getCalendarType(event.type)

  return (
    <span
      title={event.title}
      className={cn(
        'block truncate rounded px-1 py-0.5 text-[10px] font-medium leading-tight sm:text-xs',
        meta.chip
      )}
    >
      {event.title}
    </span>
  )
}
