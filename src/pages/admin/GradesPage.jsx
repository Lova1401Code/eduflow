import { useCallback, useEffect, useMemo, useState } from 'react'
import { Calculator, Eye, Pencil, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { gradeService } from '@/services/gradeService'
import { studentService } from '@/services/studentService'
import { classService } from '@/services/classService'
import { subjectService } from '@/services/subjectService'
import { academicConfigService } from '@/services/academicConfigService'
import { PageHeader } from '@/components/common/PageHeader'
import { DataTable } from '@/components/common/DataTable'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { DetailsDialog } from '@/components/common/DetailsDialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useDebounce } from '@/hooks/useDebounce'
import { usePagination } from '@/hooks/usePagination'
import { GRADE_TYPES, GRADE_TYPE_LABELS } from '@/utils/constants'
import { formatScore, formatShortDate } from '@/utils/format'
import { getStudentAverages } from '@/utils/grades'
import { getActivePeriod } from '@/utils/academic'

const emptyForm = {
  studentId: '',
  classId: '',
  subjectId: '',
  teacherId: '',
  type: 'devoir',
  score: '',
  coefficient: 1,
  periodId: '',
  date: new Date().toISOString().slice(0, 10),
}

export default function GradesPage({ teacherFilter = null }) {
  const [grades, setGrades] = useState([])
  const [students, setStudents] = useState([])
  const [classes, setClasses] = useState([])
  const [subjects, setSubjects] = useState([])
  const [periods, setPeriods] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [classFilter, setClassFilter] = useState('all')
  const [subjectFilter, setSubjectFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [periodFilter, setPeriodFilter] = useState('all')
  const [selectedStudentId, setSelectedStudentId] = useState('')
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
      let gradesData
      if (teacherFilter?.teacherId) {
        gradesData = await gradeService.getByTeacherId(teacherFilter.teacherId)
      } else {
        gradesData = await gradeService.getAll()
      }
      const [s, c, sub, config] = await Promise.all([
        studentService.getAll(),
        classService.getAll(),
        subjectService.getAll(),
        academicConfigService.getConfig(),
      ])

      let filteredStudents = s
      let filteredClasses = c
      let filteredSubjects = sub
      setPeriods(config.periods || [])

      if (teacherFilter?.classIds?.length) {
        filteredClasses = c.filter((cl) => teacherFilter.classIds.includes(cl.id))
        filteredStudents = s.filter((st) => teacherFilter.classIds.includes(st.classId))
      }
      if (teacherFilter?.subjectIds?.length) {
        filteredSubjects = sub.filter((su) => teacherFilter.subjectIds.includes(su.id))
      }

      setGrades(gradesData)
      setStudents(filteredStudents)
      setClasses(filteredClasses)
      setSubjects(filteredSubjects)
      setLoading(false)
    } catch (e) {
      console.error('load error:', e)
      setLoading(false)
    }
  }, [teacherFilter])

  useEffect(() => { load() }, [load])

  const studentMap = useMemo(
    () => Object.fromEntries(students.map((s) => [s.id, `${s.firstName} ${s.lastName}`])),
    [students]
  )
  const classMap = useMemo(() => Object.fromEntries(classes.map((c) => [c.id, c.name])), [classes])
  const subjectMap = useMemo(() => Object.fromEntries(subjects.map((s) => [s.id, s.name])), [subjects])
  const periodMap = useMemo(
    () => Object.fromEntries(periods.map((p) => [p.id, p.label])),
    [periods]
  )

  const filtered = useMemo(() => {
    const q = debouncedSearch.toLowerCase()
    return grades.filter((g) => {
      const studentName = (studentMap[g.studentId] || '').toLowerCase()
      const matchSearch = !q || studentName.includes(q)
      const matchClass = classFilter === 'all' || g.classId === classFilter
      const matchSubject = subjectFilter === 'all' || g.subjectId === subjectFilter
      const matchType = typeFilter === 'all' || g.type === typeFilter
      const matchPeriod = periodFilter === 'all' || g.periodId === periodFilter
      return matchSearch && matchClass && matchSubject && matchType && matchPeriod
    })
  }, [grades, debouncedSearch, classFilter, subjectFilter, typeFilter, periodFilter, studentMap])

  const { page, setPage, totalPages, paginatedItems, total } = usePagination(filtered)

  useEffect(() => { setPage(1) }, [debouncedSearch, classFilter, subjectFilter, typeFilter, periodFilter, setPage])

  const studentsInClass = useMemo(
    () => (form.classId ? students.filter((s) => s.classId === form.classId) : students),
    [students, form.classId]
  )

  const averages = useMemo(() => {
    if (!selectedStudentId) return null
    return getStudentAverages(selectedStudentId, grades, subjects)
  }, [selectedStudentId, grades, subjects])

  const openCreate = () => {
    setEditing(null)
    setForm({
      ...emptyForm,
      classId: classes[0]?.id || '',
      subjectId: subjects[0]?.id || '',
      teacherId: teacherFilter?.teacherId || '',
      studentId: '',
      periodId: getActivePeriod(periods)?.id || '',
    })
    setDialogOpen(true)
  }

  const openEdit = (item) => {
    setEditing(item)
    setForm({
      studentId: item.studentId,
      classId: item.classId,
      subjectId: item.subjectId,
      teacherId: item.teacherId || teacherFilter?.teacherId || '',
      type: item.type,
      score: item.score,
      coefficient: item.coefficient,
      periodId: item.periodId || '',
      date: item.date,
    })
    setDialogOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const periodId =
        form.periodId ||
        (form.date ? getActivePeriod(periods, form.date)?.id || '' : '')
      const payload = {
        ...form,
        periodId,
        score: Number(form.score),
        coefficient: Number(form.coefficient),
        teacherId: form.teacherId || teacherFilter?.teacherId || 'tch-001',
      }
      if (editing) {
        await gradeService.update(editing.id, payload)
        toast.success('Note modifiée')
      } else {
        await gradeService.create(payload)
        toast.success('Note ajoutée')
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
      await gradeService.remove(deleteTarget.id)
      toast.success('Note supprimée')
      setDeleteTarget(null)
      await load()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setDeleting(false)
    }
  }

  const typeVariant = { devoir: 'secondary', interrogation: 'warning', examen: 'default' }

  const columns = [
    { key: 'student', header: 'Élève', render: (row) => studentMap[row.studentId] || '—' },
    { key: 'class', header: 'Classe', render: (row) => classMap[row.classId] || '—' },
    { key: 'subject', header: 'Matière', render: (row) => subjectMap[row.subjectId] || '—' },
    {
      key: 'type',
      header: 'Type',
      render: (row) => (
        <Badge variant={typeVariant[row.type] || 'outline'}>
          {GRADE_TYPE_LABELS[row.type] || row.type}
        </Badge>
      ),
    },
    { key: 'score', header: 'Note', render: (row) => `${formatScore(row.score)} / 20` },
    { key: 'coefficient', header: 'Coef.' },
    { key: 'period', header: 'Période', render: (row) => periodMap[row.periodId] || '—' },
    { key: 'date', header: 'Date', render: (row) => formatShortDate(row.date) },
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
        title="Notes"
        description="Saisie et suivi des évaluations"
        actions={<Button onClick={openCreate}><Plus className="h-4 w-4" /> Ajouter</Button>}
      />

      <div className="mb-6 grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <DataTable
            columns={columns}
            data={paginatedItems}
            loading={loading}
            search={search}
            onSearchChange={setSearch}
            searchPlaceholder="Rechercher un élève..."
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
            total={total}
            filters={
              <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                <Select value={classFilter} onValueChange={setClassFilter}>
                  <SelectTrigger className="w-full sm:w-[130px]"><SelectValue placeholder="Classe" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Classes</SelectItem>
                    {classes.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Select value={subjectFilter} onValueChange={setSubjectFilter}>
                  <SelectTrigger className="w-full sm:w-[140px]"><SelectValue placeholder="Matière" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Matières</SelectItem>
                    {subjects.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="w-full sm:w-[140px]"><SelectValue placeholder="Type" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Types</SelectItem>
                    {Object.entries(GRADE_TYPE_LABELS).map(([k, v]) => (
                      <SelectItem key={k} value={k}>{v}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={periodFilter} onValueChange={setPeriodFilter}>
                  <SelectTrigger className="w-full sm:w-[150px]"><SelectValue placeholder="Période" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes périodes</SelectItem>
                    {periods.map((p) => (
                      <SelectItem key={p.id} value={p.id}>{p.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            }
          />
        </div>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Calculator className="h-4 w-4 text-primary" />
              Moyennes élève
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Select value={selectedStudentId} onValueChange={setSelectedStudentId}>
              <SelectTrigger><SelectValue placeholder="Sélectionner un élève" /></SelectTrigger>
              <SelectContent>
                {students.map((s) => (
                  <SelectItem key={s.id} value={s.id}>{s.firstName} {s.lastName}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            {averages ? (
              <div className="space-y-3">
                {averages.subjectAverages.map((sa) => (
                  <div key={sa.subjectId} className="flex items-center justify-between rounded-lg bg-muted/60 px-3 py-2 text-sm">
                    <span>{sa.subjectName}</span>
                    <span className="font-semibold">{formatScore(sa.average)} / 20</span>
                  </div>
                ))}
                <div className="flex items-center justify-between rounded-xl bg-primary px-3 py-3 text-sm text-white">
                  <span className="font-medium">Moyenne générale</span>
                  <span className="text-lg font-bold">{formatScore(averages.generalAverage)} / 20</span>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Sélectionnez un élève pour afficher ses moyennes.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Modifier la note' : 'Ajouter une note'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Classe</Label>
              <Select
                value={form.classId}
                onValueChange={(v) => setForm({ ...form, classId: v, studentId: '' })}
              >
                <SelectTrigger><SelectValue placeholder="Classe" /></SelectTrigger>
                <SelectContent>
                  {classes.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Élève</Label>
              <Select value={form.studentId} onValueChange={(v) => setForm({ ...form, studentId: v })}>
                <SelectTrigger><SelectValue placeholder="Élève" /></SelectTrigger>
                <SelectContent>
                  {studentsInClass.map((s) => (
                    <SelectItem key={s.id} value={s.id}>{s.firstName} {s.lastName}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Matière</Label>
              <Select value={form.subjectId} onValueChange={(v) => setForm({ ...form, subjectId: v })}>
                <SelectTrigger><SelectValue placeholder="Matière" /></SelectTrigger>
                <SelectContent>
                  {subjects.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Type</Label>
              <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v, coefficient: v === 'examen' ? 3 : v === 'devoir' ? 2 : 1 })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.values(GRADE_TYPES).map((t) => (
                    <SelectItem key={t} value={t}>{GRADE_TYPE_LABELS[t]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Note (/20)</Label>
              <Input type="number" min="0" max="20" step="0.25" required value={form.score} onChange={(e) => setForm({ ...form, score: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Coefficient</Label>
              <Input type="number" min="1" max="5" required value={form.coefficient} onChange={(e) => setForm({ ...form, coefficient: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Période</Label>
              <Select value={form.periodId} onValueChange={(v) => setForm({ ...form, periodId: v })}>
                <SelectTrigger><SelectValue placeholder="Période" /></SelectTrigger>
                <SelectContent>
                  {periods.map((p) => (
                    <SelectItem key={p.id} value={p.id}>{p.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Date</Label>
              <Input type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </div>
            <DialogFooter className="sm:col-span-2">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Annuler</Button>
              <Button type="submit" disabled={saving || !form.studentId}>{saving ? 'Enregistrement...' : 'Enregistrer'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        description="Supprimer cette note ?"
        onConfirm={handleDelete}
        loading={deleting}
      />

      <DetailsDialog
        open={Boolean(detailTarget)}
        onOpenChange={(o) => !o && setDetailTarget(null)}
        title={`Détails — ${detailTarget ? studentMap[detailTarget.studentId] : ''}`}
        fields={[
          { label: 'Élève', value: detailTarget ? studentMap[detailTarget.studentId] : '' },
          { label: 'Classe', value: detailTarget ? classMap[detailTarget.classId] : '' },
          { label: 'Matière', value: detailTarget ? subjectMap[detailTarget.subjectId] : '' },
          { label: 'Type', value: detailTarget ? GRADE_TYPE_LABELS[detailTarget.type] : '' },
          { label: 'Note', value: detailTarget ? `${formatScore(detailTarget.score)} / 20` : '' },
          { label: 'Coefficient', value: detailTarget?.coefficient },
          { label: 'Période', value: detailTarget ? periodMap[detailTarget.periodId] || '—' : '' },
          { label: 'Date', value: detailTarget ? formatShortDate(detailTarget.date) : '' },
        ]}
      />
    </div>
  )
}
