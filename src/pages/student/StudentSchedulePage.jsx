import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { portalService } from '@/services/portalService'
import { PageHeader } from '@/components/common/PageHeader'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'

const DAY_LABELS = {
  1: 'Lundi',
  2: 'Mardi',
  3: 'Mercredi',
  4: 'Jeudi',
  5: 'Vendredi',
}

export default function StudentSchedulePage() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [schedule, setSchedule] = useState({ class: null, slots: [] })

  useEffect(() => {
    async function load() {
      if (!user?.studentId) {
        setLoading(false)
        return
      }
      try {
        const data = await portalService.getStudentSchedule(user.studentId)
        setSchedule(data)
        setLoading(false)
      } catch (e) {
        console.error('load error:', e)
        setLoading(false)
      }
    }
    load()
  }, [user])

  const byDay = useMemo(() => {
    const map = { 1: [], 2: [], 3: [], 4: [], 5: [] }
    for (const slot of schedule.slots) {
      if (map[slot.day]) map[slot.day].push(slot)
    }
    for (const day of Object.keys(map)) {
      map[day].sort((a, b) => a.start.localeCompare(b.start))
    }
    return map
  }, [schedule.slots])

  if (loading) return <LoadingSpinner />

  return (
    <div>
      <PageHeader
        title="Emploi du temps"
        description={
          schedule.class
            ? `Classe ${schedule.class.name} — ${schedule.class.room}`
            : 'Planning hebdomadaire'
        }
      />

      {schedule.slots.length === 0 ? (
        <p className="text-sm text-muted-foreground">Aucun créneau disponible.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {[1, 2, 3, 4, 5].map((day) => (
            <div key={day} className="rounded-xl border border-border bg-white p-3 shadow-sm">
              <h3 className="mb-3 text-sm font-semibold text-slate-900">{DAY_LABELS[day]}</h3>
              <ul className="space-y-2">
                {byDay[day].length === 0 ? (
                  <li className="text-xs text-muted-foreground">Libre</li>
                ) : (
                  byDay[day].map((slot) => (
                    <li
                      key={slot.id}
                      className="rounded-lg border border-sky-100 bg-sky-50/80 px-2.5 py-2"
                    >
                      <p className="text-[11px] font-medium text-sky-700">
                        {slot.start} – {slot.end}
                      </p>
                      <p className="text-sm font-semibold text-slate-800">{slot.subjectName}</p>
                      <p className="text-xs text-muted-foreground">Salle {slot.room}</p>
                    </li>
                  ))
                )}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
