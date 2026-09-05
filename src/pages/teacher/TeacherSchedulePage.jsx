import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { timetableService } from '@/services/timetableService'
import { PageHeader } from '@/components/common/PageHeader'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'

const DAY_LABELS = {
  1: 'Lundi',
  2: 'Mardi',
  3: 'Mercredi',
  4: 'Jeudi',
  5: 'Vendredi',
}

export default function TeacherSchedulePage() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [slots, setSlots] = useState([])

  useEffect(() => {
    async function load() {
      try {
        if (!user?.teacherId) {
          setLoading(false)
          return
        }
        const data = await timetableService.getByTeacherId(user.teacherId)
        setSlots(data.slots || [])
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
    for (const slot of slots) {
      if (map[slot.day]) map[slot.day].push(slot)
    }
    for (const day of Object.keys(map)) {
      map[day].sort((a, b) => a.start.localeCompare(b.start))
    }
    return map
  }, [slots])

  if (loading) return <LoadingSpinner />

  if (!user?.teacherId) {
    return <p className="text-muted-foreground">Aucun profil enseignant lié.</p>
  }

  return (
    <div>
      <PageHeader
        title="Emploi du temps"
        description="Vos créneaux de cours de la semaine"
      />

      {slots.length === 0 ? (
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
                      key={`${slot.id}-${slot.classId}`}
                      className="rounded-lg border border-violet-100 bg-violet-50/80 px-2.5 py-2"
                    >
                      <p className="text-[11px] font-medium text-violet-700">
                        {slot.start} – {slot.end}
                      </p>
                      <p className="text-sm font-semibold text-slate-800">{slot.subjectName}</p>
                      <p className="text-xs text-muted-foreground">
                        {slot.className} · Salle {slot.room}
                      </p>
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
