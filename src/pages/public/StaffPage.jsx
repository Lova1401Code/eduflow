import { useEffect, useState } from 'react'
import { publicService } from '@/services/publicService'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { cn } from '@/utils/cn'

export default function StaffPage() {
  const [admin, setAdmin] = useState([])
  const [teachers, setTeachers] = useState([])
  const [tab, setTab] = useState('direction')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([publicService.getAdministration(), publicService.getTeam()]).then(([a, t]) => {
      setAdmin(a || [])
      setTeachers(t || [])
      setLoading(false)
    }).catch(() => {
      setLoading(false)
    })
  }, [])

  if (loading) return <LoadingSpinner className="min-h-[50vh]" />

  const tabs = [
    { id: 'direction', label: 'Direction' },
    { id: 'enseignants', label: 'Enseignants' },
    { id: 'administration', label: 'Administration' },
  ]

  const list =
    tab === 'enseignants'
      ? teachers
      : admin.filter((p) =>
          tab === 'direction'
            ? ['Directrice', 'Proviseur'].includes(p.role)
            : !['Directrice', 'Proviseur'].includes(p.role)
        )

  return (
    <div>
      <section className="bg-gradient-to-br from-indigo-600 to-violet-700 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold">Personnel</h1>
          <p className="mt-3 text-indigo-100">Direction, enseignants et administration</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap gap-2">
          {tabs.map((t) => (
            <Button
              key={t.id}
              size="sm"
              variant={tab === t.id ? 'default' : 'outline'}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </Button>
          ))}
        </div>

        <div className={cn('grid gap-6 sm:grid-cols-2 lg:grid-cols-3')}>
          {list.map((person) => (
            <Card key={person.id} className="overflow-hidden border-0 shadow-sm">
              <img src={person.photo} alt={person.name} className="h-48 w-full object-cover" />
              <CardContent className="p-5">
                <h2 className="font-semibold">{person.name}</h2>
                <p className="text-sm text-primary">{person.role}</p>
                {person.bio && <p className="mt-2 text-xs text-muted-foreground">{person.bio}</p>}
                {person.email && <p className="mt-2 text-xs text-muted-foreground">{person.email}</p>}
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  )
}
