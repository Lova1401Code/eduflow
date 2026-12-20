import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, MapPin } from 'lucide-react'
import { formatDate } from '@/utils/format'

export function EventsList({ events = [], limit = 4 }) {
  const list = events.slice(0, limit)
  return (
    <div className="rounded-[2.5rem] bg-white p-6 shadow-md ring-1 ring-ink/5">
      <div className="mb-5 flex items-center justify-between">
        <h3 className="font-display text-xl font-semibold text-ink">Événements à venir</h3>
        <Link
          to="/calendrier"
          className="text-sm font-semibold text-sun transition-colors hover:text-sun-dark"
        >
          Calendrier
        </Link>
      </div>
      <ul className="space-y-4">
        {list.map((evt) => (
          <li
            key={evt.id}
            className="flex gap-4 rounded-2xl bg-cream p-4"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-sun shadow-sm">
              <CalendarDays className="h-5 w-5" />
            </div>
            <div>
              <p className="font-semibold text-ink">{evt.title}</p>
              <p className="mt-0.5 text-xs font-medium text-ink-soft">
                {formatDate(evt.date)}
                {evt.time ? ` · ${evt.time}` : ''}
              </p>
              {evt.location && (
                <p className="mt-1 flex items-center gap-1 text-xs text-ink-soft">
                  <MapPin className="h-3 w-3" /> {evt.location}
                </p>
              )}
            </div>
          </li>
        ))}
      </ul>
      {list.length > 0 && (
        <Link
          to="/calendrier"
          className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-ink transition-colors hover:text-sun"
        >
          Voir tout le calendrier <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  )
}
