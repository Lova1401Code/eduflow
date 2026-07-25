import { cn } from '@/utils/cn'
import { getCalendarType } from '@/utils/calendar'
import { formatShortDate } from '@/utils/format'

function formatEventRange(event) {
  const start = formatShortDate(event.date)
  if (!event.endDate) return start
  return `${start} → ${formatShortDate(event.endDate)}`
}

export function CalendarEventList({ events, selectedEventId, onSelect }) {
  return (
    <aside className="lg:sticky lg:top-24 lg:self-start">
      <h2 className="mb-4 text-lg font-semibold text-slate-900">
        Tous les événements
      </h2>
      <ul className="max-h-[70vh] space-y-2 overflow-y-auto pr-1">
        {events.map((event) => {
          const meta = getCalendarType(event.type)
          const selected = event.id === selectedEventId

          return (
            <li key={event.id}>
              <button
                type="button"
                onClick={() => onSelect(event)}
                className={cn(
                  'w-full rounded-xl border px-3 py-3 text-left transition-colors',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                  selected
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                )}
              >
                <div className="mb-1.5 flex items-center gap-2">
                  <span
                    className={cn(
                      'inline-block h-2.5 w-2.5 shrink-0 rounded-sm',
                      selected ? 'bg-white/80' : meta.swatch
                    )}
                    aria-hidden
                  />
                  <span
                    className={cn(
                      'text-xs font-medium',
                      selected ? 'text-slate-300' : 'text-slate-500'
                    )}
                  >
                    {meta.label}
                  </span>
                </div>
                <p className="font-medium leading-snug">{event.title}</p>
                <p
                  className={cn(
                    'mt-1 text-xs',
                    selected ? 'text-slate-300' : 'text-slate-500'
                  )}
                >
                  {formatEventRange(event)}
                </p>
                {event.description && (
                  <p
                    className={cn(
                      'mt-1 line-clamp-2 text-xs',
                      selected ? 'text-slate-400' : 'text-slate-500'
                    )}
                  >
                    {event.description}
                  </p>
                )}
              </button>
            </li>
          )
        })}
      </ul>
    </aside>
  )
}
