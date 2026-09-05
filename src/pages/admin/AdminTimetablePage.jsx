import { useCallback, useEffect, useMemo, useState } from 'react'
import { CalendarClock, Plus, Trash2, Trash } from 'lucide-react'
import { toast } from 'sonner'
import { timetableService } from '@/services/timetableService'
import { classService } from '@/services/classService'
import { subjectService } from '@/services/subjectService'
import { PageHeader } from '@/components/common/PageHeader'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { findRoomConflicts, findOverlaps } from '@/utils/timetable'

const DAY_LABELS = {
  1: 'Lundi',
  2: 'Mardi',
  3: 'Mercredi',
  4: 'Jeudi',
  5: 'Vendredi',
}

const emptySlotForm = {
  day: 1,
  start: '08:00',
  end: '09:00',
  subjectId: '',
  room: '',
}

export default function AdminTimetablePage() {
  const [classes, setClasses] = useState([])
  const [subjects, setSubjects] = useState([])
  const [selectedClassId, setSelectedClassId] = useState('')
  const [schedule, setSchedule] = useState({ class: null, slots: [] })
  const [loading, setLoading] = useState(true)
  const [slotDialogOpen, setSlotDialogOpen] = useState(false)
  const [slotForm, setSlotForm] = useState(emptySlotForm)
  const [saving, setSaving] = useState(false)
  const [clearOpen, setClearOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const loadClasses = useCallback(async () => {
    const c = await classService.getAll()
    setClasses(c)
    return c
  }, [])

  useEffect(() => {
    let active = true
    Promise.all([loadClasses(), subjectService.getAll()]).then(([c, s]) => {
      if (!active) return
      setSubjects(s)
      setSelectedClassId(c[0]?.id || '')
      setLoading(false)
    }).catch(() => {
      setLoading(false)
    })
    return () => {
      active = false
    }
  }, [loadClasses])

  const loadSchedule = useCallback(async (classId) => {
    if (!classId) return
    const data = await timetableService.getByClassWithNames(classId)
    setSchedule(data)
  }, [])

  useEffect(() => {
    if (selectedClassId) loadSchedule(selectedClassId)
  }, [selectedClassId, loadSchedule])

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

  const openAddSlot = () => {
    setSlotForm({ ...emptySlotForm, subjectId: subjects[0]?.id || '' })
    setSlotDialogOpen(true)
  }

  const handleAddSlot = async (e) => {
    e.preventDefault()
    if (!slotForm.subjectId) {
      toast.error('Choisissez une matière')
      return
    }
    const candidate = { ...slotForm }
    const existing = schedule.slots.filter((s) => s.id !== candidate.id)
    const roomConflicts = findRoomConflicts(existing, candidate)
    if (roomConflicts.length) {
      toast.error(`Conflit de salle ${candidate.room} : ${roomConflicts.map((s) => s.subjectName).join(', ')}`)
      return
    }
    const overlaps = findOverlaps(existing, candidate)
    if (overlaps.length) {
      toast.warning(`Chevauchement avec un cours existant (${overlaps.map((s) => s.subjectName).join(', ')})`)
    }
    setSaving(true)
    try {
      await timetableService.addSlot(selectedClassId, candidate)
      toast.success('Créneau ajouté')
      setSlotDialogOpen(false)
      await loadSchedule(selectedClassId)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleRemoveSlot = async (slotId) => {
    try {
      await timetableService.removeSlot(selectedClassId, slotId)
      toast.success('Créneau supprimé')
      await loadSchedule(selectedClassId)
    } catch (err) {
      toast.error(err.message)
    }
  }

  const handleClearClass = async () => {
    setDeleting(true)
    try {
      await timetableService.clearClass(selectedClassId)
      toast.success('Emploi du temps vidé')
      setClearOpen(false)
      await loadSchedule(selectedClassId)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setDeleting(false)
    }
  }

  if (loading) return <LoadingSpinner />

  return (
    <div>
      <PageHeader
        title="Emploi du temps"
        description="Gérez les créneaux hebdomadaires de chaque classe"
        actions={
          <Button onClick={openAddSlot} disabled={!selectedClassId}>
            <Plus className="h-4 w-4" /> Ajouter un créneau
          </Button>
        }
      />

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <Select value={selectedClassId} onValueChange={setSelectedClassId}>
          <SelectTrigger className="w-full sm:w-[220px]">
            <SelectValue placeholder="Classe" />
          </SelectTrigger>
          <SelectContent>
            {classes.map((c) => (
              <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button variant="outline" className="gap-2" onClick={() => setClearOpen(true)} disabled={!schedule.slots.length}>
          <Trash className="h-4 w-4" /> Vider la classe
        </Button>
      </div>

      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <CalendarClock className="h-4 w-4" />
        {schedule.class ? `Classe ${schedule.class.name} — ${schedule.class.room} · ${schedule.slots.length} créneau(x)` : 'Aucune classe'}
      </div>

      {schedule.slots.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-border bg-white p-10 text-center text-sm text-muted-foreground">
          Aucun créneau pour cette classe. Cliquez sur « Ajouter un créneau ».
        </div>
      ) : (
        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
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
                      className="group rounded-lg border border-indigo-100 bg-indigo-50/80 px-2.5 py-2"
                    >
                      <div className="flex items-start justify-between gap-1">
                        <div>
                          <p className="text-[11px] font-medium text-indigo-700">
                            {slot.start} – {slot.end}
                          </p>
                          <p className="text-sm font-semibold text-slate-800">{slot.subjectName}</p>
                          <p className="text-xs text-muted-foreground">Salle {slot.room}</p>
                        </div>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-6 w-6 opacity-0 transition-opacity group-hover:opacity-100"
                          onClick={() => handleRemoveSlot(slot.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5 text-destructive" />
                        </Button>
                      </div>
                    </li>
                  ))
                )}
              </ul>
            </div>
          ))}
        </div>
      )}

      <Dialog open={slotDialogOpen} onOpenChange={setSlotDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Ajouter un créneau</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddSlot} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Jour</Label>
              <Select value={String(slotForm.day)} onValueChange={(v) => setSlotForm({ ...slotForm, day: Number(v) })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(DAY_LABELS).map(([k, v]) => (
                    <SelectItem key={k} value={k}>{v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Matière</Label>
              <Select value={slotForm.subjectId} onValueChange={(v) => setSlotForm({ ...slotForm, subjectId: v })}>
                <SelectTrigger><SelectValue placeholder="Matière" /></SelectTrigger>
                <SelectContent>
                  {subjects.map((s) => (
                    <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Heure de début</Label>
              <Input type="time" required value={slotForm.start} onChange={(e) => setSlotForm({ ...slotForm, start: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Heure de fin</Label>
              <Input type="time" required value={slotForm.end} onChange={(e) => setSlotForm({ ...slotForm, end: e.target.value })} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Salle</Label>
              <Input placeholder="Ex. A-12, Labo 1, Info" value={slotForm.room} onChange={(e) => setSlotForm({ ...slotForm, room: e.target.value })} />
            </div>
            <DialogFooter className="sm:col-span-2">
              <Button type="button" variant="outline" onClick={() => setSlotDialogOpen(false)}>Annuler</Button>
              <Button type="submit" disabled={saving}>{saving ? 'Ajout...' : 'Ajouter'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={clearOpen}
        onOpenChange={(open) => !open && setClearOpen(false)}
        title="Vider l'emploi du temps"
        description={`Supprimer tous les créneaux de la classe ${schedule.class?.name || ''} ?`}
        confirmLabel="Vider"
        onConfirm={handleClearClass}
        loading={deleting}
      />
    </div>
  )
}
