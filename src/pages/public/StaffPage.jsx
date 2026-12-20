import { useEffect, useState } from 'react'
import { publicService } from '@/services/publicService'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { PageHero } from '@/components/public/PageHero'
import { FilterPills } from '@/components/public/FilterPills'
import { cn } from '@/utils/cn'

const pastels = [
  { soft: 'bg-peach', role: 'text-sun' },
  { soft: 'bg-mint', role: 'text-lagoon' },
  { soft: 'bg-lavender', role: 'text-royal' },
]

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

  if (loading) return <LoadingSpinner className="min-h-[50vh] bg-cream" />

  const tabs = [
    { id: 'direction', label: 'Direction' },
    { id: 'enseignants', label: 'Enseignants' },
    { id: 'administration', label: 'Administration' },
  ].map((t) => ({ value: t.id, label: t.label }))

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
      <PageHero
        eyebrow="L'équipe"
        title="Notre personnel"
        description="Direction, enseignants et administration : une équipe engagée pour la réussite des élèves."
      />

      <section className="bg-white pb-20 pt-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FilterPills items={tabs} value={tab} onChange={setTab} className="mb-10" />

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((person, i) => {
              const pastel = pastels[i % pastels.length]
              return (
                <div
                  key={person.id}
                  className={cn(
                    'group overflow-hidden rounded-[2.25rem] p-3 transition-transform duration-300 hover:-translate-y-1.5',
                    pastel.soft
                  )}
                >
                  <img
                    src={person.photo}
                    alt={person.name}
                    className="h-48 w-full rounded-[1.75rem] object-cover"
                  />
                  <div className="p-3.5">
                    <h2 className="font-display text-lg font-semibold text-ink">{person.name}</h2>
                    <p className={cn('text-sm font-semibold', pastel.role)}>{person.role}</p>
                    {person.bio && <p className="mt-2 text-xs text-ink/70">{person.bio}</p>}
                    {person.email && <p className="mt-2 text-xs font-medium text-ink/60">{person.email}</p>}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>
    </div>
  )
}
