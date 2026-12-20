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
      <h2 className="mb-4 font-display text-lg font-semibold text-ink">
        Tous les événements
      </h2>
      <ul className="max-h-[70vh] space-y-3 overflow-y-auto pr-1">
        {events.map((event) => {
          const meta = getCalendarType(event.type)
          const selected = event.id === selectedEventId

          return (
            <li key={event.id}>
              <button
                type="button"
                onClick={() => onSelect(event)}
                className={cn(
                  'w-full rounded-[1.5rem] px-4 py-3.5 text-left transition-all',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sun',
                  selected
                    ? 'bg-ink text-white shadow-lg'
                    : 'bg-white text-ink shadow-sm hover:bg-cream'
                )}
              >
                <div className="mb-1.5 flex items-center gap-2">
                  <span
                    className={cn(
                      'inline-block h-2.5 w-2.5 shrink-0 rounded-full',
                      selected ? 'bg-butter' : meta.swatch
                    )}
                    aria-hidden
                  />
                  <span
                    className={cn(
                      'text-xs font-semibold',
                      selected ? 'text-butter' : 'text-ink-soft'
                    )}
                  >
                    {meta.label}
                  </span>
                </div>
                <p className="font-display text-sm font-semibold leading-snug">
                  {event.title}
                </p>
                <p
                  className={cn(
                    'mt-1 text-xs',
                    selected ? 'text-white/60' : 'text-ink-soft'
                  )}
                >
                  {formatEventRange(event)}
                </p>
                {event.description && (
                  <p
                    className={cn(
                      'mt-1 line-clamp-2 text-xs',
                      selected ? 'text-white/50' : 'text-ink-soft'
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
