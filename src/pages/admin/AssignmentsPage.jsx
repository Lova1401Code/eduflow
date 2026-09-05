import { useCallback, useEffect, useMemo, useState } from 'react'
import { Pencil, Plus, ShieldCheck, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { assignmentService } from '@/services/assignmentService'
import { teacherService } from '@/services/teacherService'
import { classService } from '@/services/classService'
import { subjectService } from '@/services/subjectService'
import { PageHeader } from '@/components/common/PageHeader'
import { DataTable } from '@/components/common/DataTable'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { StatCard } from '@/components/common/StatCard'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { usePagination } from '@/hooks/usePagination'

const ALL_SUBJECTS = '__all__'
const emptyForm = { teacherId: '', classId: '', subjectId: '', isResponsible: false }

export default function AssignmentsPage() {
  const [assignments, setAssignments] = useState([])
  const [teachers, setTeachers] = useState([])
  const [classes, setClasses] = useState([])
  const [subjects, setSubjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [classFilter, setClassFilter] = useState('all')
  const [teacherFilter, setTeacherFilter] = useState('all')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async () => {
    try {
      setLoading(true)
      const [a, t, c, s] = await Promise.all([
        assignmentService.getAll(),
        teacherService.getAll(),
        classService.getAll(),
        subjectService.getAll(),
      ])
      setAssignments(a)
      setTeachers(t)
      setClasses(c)
      setSubjects(s)
      setLoading(false)
    } catch (e) {
      console.error('load error:', e)
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const teacherMap = useMemo(
    () => Object.fromEntries(teachers.map((t) => [t.id, `${t.firstName} ${t.lastName}`])),
    [teachers]
  )
  const classMap = useMemo(() => Object.fromEntries(classes.map((c) => [c.id, c.name])), [classes])
  const subjectMap = useMemo(() => Object.fromEntries(subjects.map((s) => [s.id, s.name])), [subjects])

  const filtered = useMemo(() => {
    return assignments.filter(
      (a) =>
        (classFilter === 'all' || a.classId === classFilter) &&
        (teacherFilter === 'all' || a.teacherId === teacherFilter)
    )
  }, [assignments, classFilter, teacherFilter])

  const { page, setPage, totalPages, paginatedItems, total } = usePagination(filtered)

  useEffect(() => {
    setPage(1)
  }, [classFilter, teacherFilter, setPage])

  const stats = useMemo(() => {
    const responsableCount = assignments.filter((a) => a.isResponsible).length
    return { total: assignments.length, responsableCount }
  }, [assignments])

  const openCreate = () => {
    setEditing(null)
    setForm({ ...emptyForm, teacherId: teachers[0]?.id || '', classId: classes[0]?.id || '', subjectId: subjects[0]?.id || '' })
    setDialogOpen(true)
  }

  const openEdit = (item) => {
    setEditing(item)
    setForm({
      teacherId: item.teacherId,
      classId: item.classId,
      subjectId: item.subjectId,
      isResponsible: Boolean(item.isResponsible),
    })
    setDialogOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editing) {
        await assignmentService.update(editing.id, form)
        toast.success('Affectation modifiée')
      } else if (form.subjectId === ALL_SUBJECTS) {
        const { created } = await assignmentService.assignAllSubjects(form.teacherId, form.classId, {
          isResponsible: form.isResponsible,
        })
        toast.success(
          created
            ? `${created} matière(s) affectée(s)${form.isResponsible ? ' et enseignant désigné responsable' : ''}`
            : 'Enseignant déjà affecté à toutes les matières de cette classe'
        )
      } else {
        await assignmentService.create(form)
        toast.success('Affectation ajoutée')
      }
      setDialogOpen(false)
      await load()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await assignmentService.remove(deleteTarget.id)
      toast.success('Affectation supprimée')
      setDeleteTarget(null)
      await load()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setDeleting(false)
    }
  }

  const columns = [
    {
      key: 'teacher',
      header: 'Enseignant',
      render: (row) => <span className="font-medium">{teacherMap[row.teacherId] || '—'}</span>,
    },
    { key: 'class', header: 'Classe', render: (row) => classMap[row.classId] || '—' },
    { key: 'subject', header: 'Matière', render: (row) => subjectMap[row.subjectId] || '—' },
    {
      key: 'responsable',
      header: 'Responsable',
      render: (row) =>
        row.isResponsible ? (
          <Badge variant="success"><ShieldCheck className="mr-1 h-3 w-3" /> Responsable</Badge>
        ) : (
          <Badge variant="outline">Enseignant</Badge>
        ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex gap-1">
          <Button size="icon" variant="ghost" onClick={() => openEdit(row)}><Pencil className="h-4 w-4" /></Button>
          <Button size="icon" variant="ghost" onClick={() => setDeleteTarget(row)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
        </div>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Affectations"
        description="Assignez les enseignants aux classes et matières (plusieurs possibles)"
        actions={<Button onClick={openCreate}><Plus className="h-4 w-4" /> Ajouter</Button>}
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total affectations" value={stats.total} icon={Pencil} />
        <StatCard title="Responsables de classe" value={stats.responsableCount} icon={ShieldCheck} />
        <StatCard title="Enseignants affectés" value={new Set(assignments.map((a) => a.teacherId)).size} icon={Pencil} />
        <StatCard title="Classes couvertes" value={new Set(assignments.map((a) => a.classId)).size} icon={Pencil} />
      </div>

      <DataTable
        columns={columns}
        data={paginatedItems}
        loading={loading}
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        total={total}
        filters={
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            <Select value={teacherFilter} onValueChange={setTeacherFilter}>
              <SelectTrigger className="w-full sm:w-[180px]"><SelectValue placeholder="Enseignant" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les enseignants</SelectItem>
                {teachers.map((t) => (
                  <SelectItem key={t.id} value={t.id}>{t.firstName} {t.lastName}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={classFilter} onValueChange={setClassFilter}>
              <SelectTrigger className="w-full sm:w-[150px]"><SelectValue placeholder="Classe" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes les classes</SelectItem>
                {classes.map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        }
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Modifier l\'affectation' : 'Ajouter une affectation'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="grid gap-4">
            <div className="space-y-2">
              <Label>Enseignant</Label>
              <Select value={form.teacherId} onValueChange={(v) => setForm({ ...form, teacherId: v })}>
                <SelectTrigger><SelectValue placeholder="Enseignant" /></SelectTrigger>
                <SelectContent>
                  {teachers.map((t) => (
                    <SelectItem key={t.id} value={t.id}>{t.firstName} {t.lastName}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Classe</Label>
              <Select value={form.classId} onValueChange={(v) => setForm({ ...form, classId: v })}>
                <SelectTrigger><SelectValue placeholder="Classe" /></SelectTrigger>
                <SelectContent>
                  {classes.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Matière</Label>
              <Select value={form.subjectId} onValueChange={(v) => setForm({ ...form, subjectId: v })}>
                <SelectTrigger><SelectValue placeholder="Matière" /></SelectTrigger>
                <SelectContent>
                  {!editing && (
                    <SelectItem value={ALL_SUBJECTS}>Toutes les matières</SelectItem>
                  )}
                  {subjects.map((s) => (
                    <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {!editing && form.subjectId === ALL_SUBJECTS && (
                <p className="text-xs text-muted-foreground">
                  L'enseignant sera affecté à toutes les matières de la classe choisie.
                </p>
              )}
            </div>
            <label className="flex items-center gap-2 rounded-xl border border-border p-3">
              <Checkbox
                checked={form.isResponsible}
                onCheckedChange={(v) => setForm({ ...form, isResponsible: Boolean(v) })}
              />
              <span className="text-sm font-medium">Responsable de la classe</span>
            </label>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Annuler</Button>
              <Button type="submit" disabled={saving}>{saving ? 'Enregistrement...' : 'Enregistrer'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        description="Supprimer cette affectation ?"
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  )
}
