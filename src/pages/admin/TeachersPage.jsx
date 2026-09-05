import { useCallback, useEffect, useMemo, useState } from 'react'
import { Eye, Pencil, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { teacherService } from '@/services/teacherService'
import { subjectService } from '@/services/subjectService'
import { classService } from '@/services/classService'
import { assignmentService } from '@/services/assignmentService'
import { PageHeader } from '@/components/common/PageHeader'
import { DataTable } from '@/components/common/DataTable'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { DetailsDialog } from '@/components/common/DetailsDialog'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useDebounce } from '@/hooks/useDebounce'
import { usePagination } from '@/hooks/usePagination'
import { getInitials } from '@/utils/format'

const emptyForm = {
  firstName: '',
  lastName: '',
  gender: 'M',
  email: '',
  phone: '',
  subjectIds: [],
  assignments: [],
  photo: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80',
  bio: '',
}

const draftKey = () => `draft-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`

export default function TeachersPage() {
  const [teachers, setTeachers] = useState([])
  const [subjects, setSubjects] = useState([])
  const [classes, setClasses] = useState([])
  const [assignmentsByTeacher, setAssignmentsByTeacher] = useState({})
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [detailTarget, setDetailTarget] = useState(null)

  const debouncedSearch = useDebounce(search)

  const load = useCallback(async () => {
    try {
      setLoading(true)
      const [t, s, c, allAssignments] = await Promise.all([
        teacherService.getAll(),
        subjectService.getAll(),
        classService.getAll(),
        assignmentService.getAll(),
      ])
      setTeachers(t)
      setSubjects(s)
      setClasses(c)
      const map = {}
      for (const a of allAssignments) {
        ;(map[a.teacherId] ||= []).push(a)
      }
      setAssignmentsByTeacher(map)
      setLoading(false)
    } catch (e) {
      console.error('load error:', e)
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const subjectMap = useMemo(() => Object.fromEntries(subjects.map((s) => [s.id, s.name])), [subjects])
  const classMap = useMemo(() => Object.fromEntries(classes.map((c) => [c.id, c.name])), [classes])

  const filtered = useMemo(() => {
    const q = debouncedSearch.toLowerCase()
    return teachers.filter(
      (t) =>
        !q ||
        t.firstName.toLowerCase().includes(q) ||
        t.lastName.toLowerCase().includes(q) ||
        t.email.toLowerCase().includes(q)
    )
  }, [teachers, debouncedSearch])

  const { page, setPage, totalPages, paginatedItems, total } = usePagination(filtered)

  const openCreate = () => {
    setEditing(null)
    setForm({ ...emptyForm, subjectIds: [], assignments: [] })
    setDialogOpen(true)
  }

  const openEdit = (teacher) => {
    setEditing(teacher)
    const existing = assignmentsByTeacher[teacher.id] || []
    setForm({
      firstName: teacher.firstName,
      lastName: teacher.lastName,
      gender: teacher.gender,
      email: teacher.email,
      phone: teacher.phone,
      subjectIds: teacher.subjectIds || [],
      assignments: existing.map((a) => ({
        key: a.id,
        assignmentId: a.id,
        classId: a.classId,
        subjectId: a.subjectId,
        allSubjects: false,
        isResponsible: Boolean(a.isResponsible),
      })),
      photo: teacher.photo,
      bio: teacher.bio || '',
    })
    setDialogOpen(true)
  }

  const toggleSubject = (subjectId) => {
    setForm((f) => ({
      ...f,
      subjectIds: f.subjectIds.includes(subjectId)
        ? f.subjectIds.filter((id) => id !== subjectId)
        : [...f.subjectIds, subjectId],
    }))
  }

  const addAssignmentRow = () => {
    setForm((f) => ({
      ...f,
      assignments: [
        ...f.assignments,
        { key: draftKey(), assignmentId: null, classId: '', subjectId: '', allSubjects: false, isResponsible: false },
      ],
    }))
  }

  const updateAssignmentRow = (key, patch) => {
    setForm((f) => ({
      ...f,
      assignments: f.assignments.map((row) =>
        row.key === key ? { ...row, ...patch } : row
      ),
    }))
  }

  const removeAssignmentRow = (key) => {
    setForm((f) => ({
      ...f,
      assignments: f.assignments.filter((row) => row.key !== key),
    }))
  }

  const syncAssignments = async (teacherId, rows) => {
    const existing = await assignmentService.getByTeacherId(teacherId)
    const existingById = new Map(existing.map((a) => [a.id, a]))
    const keptIds = new Set(rows.filter((r) => r.assignmentId).map((r) => r.assignmentId))
    const allSubjectsClassIds = new Set(
      rows.filter((r) => r.allSubjects && r.classId).map((r) => r.classId)
    )

    for (const a of existing) {
      if (keptIds.has(a.id)) continue
      if (allSubjectsClassIds.has(a.classId)) continue
      await assignmentService.remove(a.id)
    }

    for (const row of rows) {
      if (!row.classId) continue

      if (row.allSubjects) {
        if (row.assignmentId) await assignmentService.remove(row.assignmentId)
        await assignmentService.assignAllSubjects(teacherId, row.classId, {
          isResponsible: row.isResponsible,
        })
        continue
      }

      if (!row.subjectId) continue
      if (row.assignmentId) {
        const prev = existingById.get(row.assignmentId)
        if (
          prev &&
          (prev.classId !== row.classId ||
            prev.subjectId !== row.subjectId ||
            Boolean(prev.isResponsible) !== Boolean(row.isResponsible))
        ) {
          await assignmentService.update(row.assignmentId, {
            teacherId,
            classId: row.classId,
            subjectId: row.subjectId,
            isResponsible: row.isResponsible,
          })
        }
      } else {
        await assignmentService.create({
          teacherId,
          classId: row.classId,
          subjectId: row.subjectId,
          isResponsible: row.isResponsible,
        })
      }
    }
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      let teacherId
      if (editing) {
        await teacherService.update(editing.id, form)
        teacherId = editing.id
        toast.success('Enseignant modifié')
      } else {
        const created = await teacherService.create({ ...form, hireDate: new Date().toISOString().slice(0, 10) })
        teacherId = created.id
        toast.success('Enseignant ajouté')
      }
      try {
        await syncAssignments(teacherId, form.assignments)
      } catch (err) {
        toast.error(`Erreur sur les affectations : ${err.message}`)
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
      await assignmentService.bulkRemove(
        (assignmentsByTeacher[deleteTarget.id] || []).map((a) => a.id)
      )
      await teacherService.remove(deleteTarget.id)
      toast.success('Enseignant supprimé')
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
      key: 'photo',
      header: 'Photo',
      render: (row) => (
        <Avatar className="h-9 w-9">
          <AvatarImage src={row.photo} />
          <AvatarFallback>{getInitials(row.firstName, row.lastName)}</AvatarFallback>
        </Avatar>
      ),
    },
    { key: 'lastName', header: 'Nom' },
    { key: 'firstName', header: 'Prénom' },
    {
      key: 'subjects',
      header: 'Matières',
      render: (row) => (
        <div className="flex max-w-[280px] flex-wrap gap-1">
          {(row.subjectIds || []).map((id) => (
            <Badge key={id} variant="secondary">{subjectMap[id] || id}</Badge>
          ))}
        </div>
      ),
    },
    {
      key: 'classes',
      header: 'Classes',
      render: (row) => {
        const assigned = assignmentsByTeacher[row.id] || []
        const classIds = [...new Set(assigned.map((a) => a.classId))]
        return (
          <div className="flex max-w-[240px] flex-wrap gap-1">
            {classIds.length ? classIds.map((id) => (
              <Badge key={id} variant="outline">{classMap[id] || id}</Badge>
            )) : <span className="text-muted-foreground">—</span>}
          </div>
        )
      },
    },
    { key: 'phone', header: 'Téléphone' },
    { key: 'email', header: 'Email', cellClassName: 'max-w-[180px] truncate' },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex gap-1">
          <Button size="icon" variant="ghost" onClick={() => setDetailTarget(row)}><Eye className="h-4 w-4" /></Button>
          <Button size="icon" variant="ghost" onClick={() => openEdit(row)}><Pencil className="h-4 w-4" /></Button>
          <Button size="icon" variant="ghost" onClick={() => setDeleteTarget(row)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
        </div>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Enseignants"
        description="Équipe pédagogique — matières et affectations aux classes"
        actions={<Button onClick={openCreate}><Plus className="h-4 w-4" /> Ajouter</Button>}
      />

      <DataTable
        columns={columns}
        data={paginatedItems}
        loading={loading}
        search={search}
        onSearchChange={setSearch}
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        total={total}
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'Modifier l\'enseignant' : 'Ajouter un enseignant'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Prénom</Label>
              <Input required value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Nom</Label>
              <Input required value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Genre</Label>
              <Select value={form.gender} onValueChange={(v) => setForm({ ...form, gender: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="M">Homme</SelectItem>
                  <SelectItem value="F">Femme</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Téléphone</Label>
              <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Matières enseignées (plusieurs possibles)</Label>
              <div className="grid max-h-40 grid-cols-2 gap-1 overflow-y-auto rounded-xl border border-border p-2 sm:grid-cols-3">
                {subjects.map((s) => (
                  <label
                    key={s.id}
                    className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-accent"
                  >
                    <Checkbox
                      checked={form.subjectIds.includes(s.id)}
                      onCheckedChange={() => toggleSubject(s.id)}
                    />
                    {s.name}
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-3 sm:col-span-2">
              <div className="flex items-center justify-between">
                <Label className="text-base">Affectations (classe + matière)</Label>
                <Button type="button" size="sm" variant="outline" onClick={addAssignmentRow}>
                  <Plus className="h-4 w-4" /> Affecter
                </Button>
              </div>
              {form.assignments.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  Aucune affectation. Ajoutez un enseignant à une ou plusieurs classes et matières.
                </p>
              )}
              <div className="space-y-2">
                {form.assignments.map((row, index) => (
                  <div key={row.key} className="flex flex-wrap items-end gap-2 rounded-xl border border-border p-2">
                    <div className="w-full space-y-2 sm:w-[45%]">
                      <Label>Classe</Label>
                      <Select value={row.classId} onValueChange={(v) => updateAssignmentRow(row.key, { classId: v })}>
                        <SelectTrigger><SelectValue placeholder="Classe" /></SelectTrigger>
                        <SelectContent>
                          {classes.map((c) => (
                            <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="w-full space-y-2 sm:w-[35%]">
                      <Label>Matière</Label>
                      {row.allSubjects ? (
                        <div className="flex h-9 items-center rounded-md border border-border bg-muted px-3 text-sm text-muted-foreground">
                          Toutes les matières
                        </div>
                      ) : (
                        <Select value={row.subjectId} onValueChange={(v) => updateAssignmentRow(row.key, { subjectId: v })}>
                          <SelectTrigger><SelectValue placeholder="Matière" /></SelectTrigger>
                          <SelectContent>
                            {subjects.map((s) => (
                              <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    </div>
                    <div className="flex items-center gap-2 pb-2.5">
                      <Checkbox
                        checked={Boolean(row.allSubjects)}
                        onCheckedChange={(v) => updateAssignmentRow(row.key, { allSubjects: Boolean(v) })}
                        disabled={!row.classId}
                      />
                      <Label className="text-sm font-normal">Toutes les matières</Label>
                    </div>
                    <div className="ml-auto pb-1.5">
                      <Button type="button" size="icon" variant="ghost" onClick={() => removeAssignmentRow(row.key)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                    <p className="w-full text-[11px] text-muted-foreground">
                      Affectation {index + 1}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label>Photo (URL)</Label>
              <Input value={form.photo} onChange={(e) => setForm({ ...form, photo: e.target.value })} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Bio</Label>
              <Textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
            </div>
            <DialogFooter className="sm:col-span-2">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Annuler</Button>
              <Button type="submit" disabled={saving}>{saving ? 'Enregistrement...' : 'Enregistrer'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        description={`Supprimer ${deleteTarget?.firstName} ${deleteTarget?.lastName} ?`}
        onConfirm={handleDelete}
        loading={deleting}
      />

      <DetailsDialog
        open={Boolean(detailTarget)}
        onOpenChange={(o) => !o && setDetailTarget(null)}
        title={`Détails — ${detailTarget?.firstName} ${detailTarget?.lastName}`}
        fields={[
          { label: 'Genre', value: detailTarget?.gender === 'F' ? 'Femme' : 'Homme' },
          { label: 'Téléphone', value: detailTarget?.phone },
          { label: 'Email', value: detailTarget?.email },
          { label: "Date d'embauche", value: detailTarget?.hireDate },
          { label: 'Bio', value: detailTarget?.bio, full: true },
        ]}
      >
        <div className="flex items-center gap-3 rounded-xl bg-muted/50 p-4">
          <Avatar className="h-14 w-14">
            <AvatarImage src={detailTarget?.photo} />
            <AvatarFallback>
              {detailTarget ? getInitials(detailTarget.firstName, detailTarget.lastName) : ''}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="font-semibold">
              {detailTarget?.firstName} {detailTarget?.lastName}
            </p>
            <p className="text-sm text-muted-foreground">{detailTarget?.email}</p>
          </div>
        </div>

        {detailTarget && (
          <div className="space-y-3">
            <div className="space-y-1">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Matières enseignées
              </p>
              {(detailTarget.subjectIds || []).length ? (
                <div className="flex flex-wrap gap-1">
                  {detailTarget.subjectIds.map((id) => (
                    <Badge key={id} variant="secondary">{subjectMap[id] || id}</Badge>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">—</p>
              )}
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Affectations
              </p>
              {(assignmentsByTeacher[detailTarget.id] || []).length ? (
                <ul className="space-y-1">
                  {assignmentsByTeacher[detailTarget.id].map((a) => (
                    <li key={a.id} className="flex flex-wrap items-center gap-2 text-sm">
                      <Badge variant="outline">{classMap[a.classId] || a.classId}</Badge>
                      <span className="text-muted-foreground">·</span>
                      <span>{subjectMap[a.subjectId] || a.subjectId}</span>
                      {a.isResponsible && <Badge variant="default">Responsable</Badge>}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">—</p>
              )}
            </div>
          </div>
        )}
      </DetailsDialog>
    </div>
  )
}
