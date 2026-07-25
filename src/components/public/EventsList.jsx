import { Link } from 'react-router-dom'
import { CalendarDays, MapPin } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatDate } from '@/utils/format'

export function EventsList({ events = [], limit = 4 }) {
  const list = events.slice(0, limit)
  return (
    <Card className="h-full border-0 shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Événements à venir</CardTitle>
        <Link to="/calendrier" className="text-sm text-primary hover:underline">
          Calendrier
        </Link>
      </CardHeader>
      <CardContent>
        <ul className="space-y-4">
          {list.map((evt) => (
            <li key={evt.id} className="flex gap-3 border-b border-border pb-4 last:border-0 last:pb-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
                <CalendarDays className="h-4 w-4" />
              </div>
              <div>
                <p className="font-medium">{evt.title}</p>
                <p className="text-xs text-muted-foreground">
                  {formatDate(evt.date)}
                  {evt.time ? ` · ${evt.time}` : ''}
                </p>
                {evt.location && (
                  <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="h-3 w-3" /> {evt.location}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}
