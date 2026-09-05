import { useCallback, useEffect, useMemo, useState } from 'react'
import { Check, Clock, Save, UserX, CalendarClock } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/hooks/useAuth'
import { absenceService } from '@/services/absenceService'
import { classService } from '@/services/classService'
import { studentService } from '@/services/studentService'
import { timetableService } from '@/services/timetableService'
import { PageHeader } from '@/components/common/PageHeader'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ABSENCE_STATUS_LABELS } from '@/utils/constants'
import { cn } from '@/utils/cn'
import { formatShortDate } from '@/utils/format'

const DAY_LABELS = { 1: 'Lundi', 2: 'Mardi', 3: 'Mercredi', 4: 'Jeudi', 5: 'Vendredi' }

function getDayOfWeek(dateStr) {
  const d = new Date(dateStr + 'T12:00:00')
  const jsDay = d.getDay()
  return jsDay === 0 ? 7 : jsDay
}

export default function TeacherAbsencesPage() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [classes, setClasses] = useState([])
  const [students, setStudents] = useState([])
  const [allSlots, setAllSlots] = useState([])
  const [existingAbsences, setExistingAbsences] = useState([])

  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [selectedClassId, setSelectedClassId] = useState('')
  const [selectedSlotId, setSelectedSlotId] = useState('')

  const [attendance, setAttendance] = useState({})

  const loadInitial = useCallback(async () => {
    try {
      if (!user?.teacherId) {
        setLoading(false)
        return
      }
      const [myClasses, timetable] = await Promise.all([
        classService.getByTeacherId(user.teacherId),
        timetableService.getByTeacherId(user.teacherId),
      ])
      setClasses(myClasses)
      setAllSlots(timetable.slots || [])
      setLoading(false)
    } catch (e) {
      console.error('load error:', e)
      setLoading(false)
    }
  }, [user])

  useEffect(() => { loadInitial() }, [loadInitial])

  useEffect(() => {
    if (!selectedClassId) {
      setStudents([])
      return
    }
    studentService.getByClassIds([selectedClassId]).then(setStudents)
  }, [selectedClassId])

  const dayOfWeek = useMemo(() => getDayOfWeek(selectedDate), [selectedDate])

  const slotsForDay = useMemo(() => {
    if (!selectedClassId) return []
    return allSlots
      .filter((s) => s.classId === selectedClassId && s.day === dayOfWeek)
      .sort((a, b) => a.start.localeCompare(b.start))
  }, [allSlots, selectedClassId, dayOfWeek])

  const selectedSlot = useMemo(
    () => slotsForDay.find((s) => s.id === selectedSlotId) || null,
    [slotsForDay, selectedSlotId]
  )

  useEffect(() => {
    if (!selectedClassId || !selectedDate) {
      setExistingAbsences([])
      return
    }
    absenceService.getByClassAndDate(selectedClassId, selectedDate).then(setExistingAbsences)
  }, [selectedClassId, selectedDate])

  useEffect(() => {
    const map = {}
    for (const s of students) {
      const existing = existingAbsences.find(
        (a) => a.studentId === s.id && a.slotId === selectedSlotId
      )
      map[s.id] = existing
        ? { status: existing.status, note: existing.note || '' }
        : { status: 'present', note: '' }
    }
    setAttendance(map)
  }, [students, existingAbsences, selectedSlotId])

  const handleStatus = (studentId, status) => {
    setAttendance((prev) => ({
      ...prev,
      [studentId]: { ...prev[studentId], status },
    }))
  }

  const handleSave = async () => {
    if (!selectedSlot) return
    setSaving(true)
    try {
      const records = []
      for (const student of students) {
        const att = attendance[student.id]
        if (!att || att.status === 'present') continue
        records.push({
          studentId: student.id,
          classId: selectedClassId,
          subjectId: selectedSlot.subjectId,
          teacherId: user.teacherId,
          date: selectedDate,
          startTime: selectedSlot.start,
          endTime: selectedSlot.end,
          slotId: selectedSlot.id,
          status: att.status,
          justified: false,
          justification: null,
          note: att.note || '',
        })
      }

      if (records.length === 0) {
        toast.info('Tous les élèves sont présents')
        setSaving(false)
        return
      }

      await absenceService.bulkCreate(records)
      toast.success(`${records.length} absence(s) enregistrée(s)`)

      const updated = await absenceService.getByClassAndDate(selectedClassId, selectedDate)
      setExistingAbsences(updated)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const absentCount = useMemo(
    () => Object.values(attendance).filter((a) => a?.status !== 'present').length,
    [attendance]
  )

  if (loading) return <LoadingSpinner />

  if (!user?.teacherId) {
    return <p className="text-muted-foreground">Aucun profil enseignant lié.</p>
  }

  return (
    <div>
      <PageHeader
        title="Prise de présence"
        description="Marquez les absences et retards pour vos cours"
        actions={
          <Button onClick={handleSave} disabled={saving || !selectedSlot}>
            <Save className="h-4 w-4" />
            {saving ? 'Enregistrement...' : 'Enregistrer'}
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="space-y-2">
          <Label>Date</Label>
          <Input
            type="date"
            value={selectedDate}
            onChange={(e) => {
              setSelectedDate(e.target.value)
              setSelectedSlotId('')
            }}
          />
        </div>
        <div className="space-y-2">
          <Label>Classe</Label>
          <Select
            value={selectedClassId}
            onValueChange={(v) => {
              setSelectedClassId(v)
              setSelectedSlotId('')
            }}
          >
            <SelectTrigger><SelectValue placeholder="Sélectionner une classe" /></SelectTrigger>
            <SelectContent>
              {classes.map((c) => (
                <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Créneau horaire</Label>
          <Select value={selectedSlotId} onValueChange={setSelectedSlotId} disabled={!selectedClassId}>
            <SelectTrigger><SelectValue placeholder={selectedClassId ? 'Sélectionner un créneau' : 'Choisir une classe d\'abord'} /></SelectTrigger>
            <SelectContent>
              {slotsForDay.length === 0 ? (
                <SelectItem value="__none" disabled>
                  Aucun créneau ce jour
                </SelectItem>
              ) : (
                slotsForDay.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.start} – {s.end} · {s.subjectName}
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>
        </div>
      </div>

      {selectedSlot && (
        <Card className="mb-6 border-violet-100 bg-violet-50/50">
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-white">
              <CalendarClock className="h-5 w-5" />
            </div>
            <div>
              <p className="font-semibold text-slate-900">
                {selectedSlot.subjectName} — {classes.find((c) => c.id === selectedClassId)?.name}
              </p>
              <p className="text-sm text-muted-foreground">
                {DAY_LABELS[dayOfWeek]} {formatShortDate(selectedDate)} · {selectedSlot.start} – {selectedSlot.end} · Salle {selectedSlot.room}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {selectedClassId && selectedSlot && students.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">
              Élèves ({students.length})
            </h3>
            {absentCount > 0 && (
              <Badge variant="danger">
                {absentCount} absent{absentCount > 1 ? 's' : ''}
              </Badge>
            )}
          </div>

          {students.map((student) => {
            const att = attendance[student.id]
            const status = att?.status || 'present'

            return (
              <div
                key={student.id}
                className={cn(
                  'flex items-center justify-between rounded-xl border px-4 py-3 transition-colors',
                  status === 'absent' && 'border-red-200 bg-red-50',
                  status === 'absent_journee' && 'border-red-300 bg-red-100',
                  status === 'retard' && 'border-orange-200 bg-orange-50',
                  status === 'present' && 'border-border bg-white'
                )}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold text-slate-700">
                    {student.firstName.charAt(0)}{student.lastName.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      {student.firstName} {student.lastName}
                    </p>
                    <p className="text-xs text-muted-foreground">{student.matricule}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <Button
                    size="sm"
                    variant={status === 'present' ? 'default' : 'outline'}
                    className={cn(
                      'h-8 gap-1.5 px-3',
                      status === 'present' && 'bg-emerald-600 hover:bg-emerald-700'
                    )}
                    onClick={() => handleStatus(student.id, 'present')}
                  >
                    <Check className="h-3.5 w-3.5" />
                    Présent
                  </Button>
                  <Button
                    size="sm"
                    variant={status === 'absent' ? 'default' : 'outline'}
                    className={cn(
                      'h-8 gap-1.5 px-3',
                      status === 'absent' && 'bg-red-600 hover:bg-red-700'
                    )}
                    onClick={() => handleStatus(student.id, 'absent')}
                  >
                    <UserX className="h-3.5 w-3.5" />
                    Absent
                  </Button>
                  <Button
                    size="sm"
                    variant={status === 'retard' ? 'default' : 'outline'}
                    className={cn(
                      'h-8 gap-1.5 px-3',
                      status === 'retard' && 'bg-orange-500 hover:bg-orange-600'
                    )}
                    onClick={() => handleStatus(student.id, 'retard')}
                  >
                    <Clock className="h-3.5 w-3.5" />
                    Retard
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {selectedClassId && selectedSlot && students.length === 0 && (
        <p className="text-sm text-muted-foreground">Aucun élève dans cette classe.</p>
      )}

      {selectedClassId && slotsForDay.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <CalendarClock className="mb-3 h-10 w-10 text-muted-foreground" />
            <p className="text-sm font-medium text-muted-foreground">
              Aucun créneau pour cette classe le {DAY_LABELS[dayOfWeek]}
            </p>
          </CardContent>
        </Card>
      )}

      {selectedSlot && existingAbsences.length > 0 && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-base">
              Absences déjà enregistrées — {existingAbsences.length}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {existingAbsences.map((a) => {
                const st = students.find((s) => s.id === a.studentId)
                return (
                  <li key={a.id} className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-sm">
                    <span className="font-medium">
                      {st ? `${st.firstName} ${st.lastName}` : a.studentId}
                    </span>
                    <div className="flex items-center gap-2">
                      <Badge variant={a.status === 'absent' || a.status === 'absent_journee' ? 'danger' : 'warning'}>
                        {ABSENCE_STATUS_LABELS[a.status] || a.status}
                      </Badge>
                      {a.startTime && (
                        <span className="text-xs text-muted-foreground">{a.startTime}–{a.endTime}</span>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
