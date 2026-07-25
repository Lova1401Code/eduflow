import { useEffect, useState } from 'react'
import { publicService } from '@/services/publicService'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { formatDate } from '@/utils/format'

const typeLabels = {
  rentree: { label: 'Rentrée', variant: 'default' },
  vacances: { label: 'Vacances', variant: 'secondary' },
  examens: { label: 'Examens', variant: 'warning' },
  reunion: { label: 'Réunion', variant: 'outline' },
  ferie: { label: 'Férié', variant: 'danger' },
}

export default function CalendarPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    publicService.getCalendar().then((d) => {
      setData(d)
      setLoading(false)
    })
  }, [])

  if (loading || !data) return <LoadingSpinner className="min-h-[50vh]" />

  return (
    <div>
      <section className="bg-slate-900 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold">Calendrier scolaire</h1>
          <p className="mt-3 text-slate-300">Année {data.year}</p>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="space-y-4">
          {data.events.map((evt) => {
            const meta = typeLabels[evt.type] || { label: evt.type, variant: 'outline' }
            return (
              <Card key={evt.id} className="border-0 shadow-sm">
                <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <Badge variant={meta.variant}>{meta.label}</Badge>
                      <span className="text-xs text-muted-foreground">
                        {formatDate(evt.date)}
                        {evt.endDate ? ` → ${formatDate(evt.endDate)}` : ''}
                      </span>
                    </div>
                    <h2 className="font-semibold">{evt.title}</h2>
                    <p className="text-sm text-muted-foreground">{evt.description}</p>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </section>
    </div>
  )
}
