import { useCallback, useEffect, useMemo, useState } from 'react'
import { Eye, Pencil, Trash2, CheckCircle2, XCircle, BarChart3, Inbox, Paperclip } from 'lucide-react'
import { toast } from 'sonner'
import { absenceService } from '@/services/absenceService'
import { studentService } from '@/services/studentService'
import { classService } from '@/services/classService'
import { subjectService } from '@/services/subjectService'
import { teacherService } from '@/services/teacherService'
import { PageHeader } from '@/components/common/PageHeader'
import { DataTable } from '@/components/common/DataTable'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { DetailsDialog } from '@/components/common/DetailsDialog'
import { StatCard } from '@/components/common/StatCard'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useDebounce } from '@/hooks/useDebounce'
import { usePagination } from '@/hooks/usePagination'
import { ABSENCE_STATUS_LABELS, JUSTIFICATION_STATUSES } from '@/utils/constants'
import { formatShortDate } from '@/utils/format'
import { AttachmentView } from '@/components/common/AttachmentView'

const emptyForm = {
  status: 'absent',
  justified: false,
  justification: '',
  note: '',
}

export default function AdminAbsencesPage() {
  const [absences, setAbsences] = useState([])
  const [students, setStudents] = useState([])
  const [classes, setClasses] = useState([])
  const [subjects, setSubjects] = useState([])
  const [teachers, setTeachers] = useState([])
  const [loading, setLoading] = useState(true)

  const [search, setSearch] = useState('')
  const [classFilter, setClassFilter] = useState('all')
  const [subjectFilter, setSubjectFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [justifiedFilter, setJustifiedFilter] = useState('all')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [detailTarget, setDetailTarget] = useState(null)

  const [pendingJustifications, setPendingJustifications] = useState([])
  const [reviewTarget, setReviewTarget] = useState(null)
  const [reviewing, setReviewing] = useState(false)

  const [stats, setStats] = useState(null)

  const debouncedSearch = useDebounce(search)

  const load = useCallback(async () => {
    try {
      setLoading(true)
      const [a, s, c, sub, t, pending] = await Promise.all([
        absenceService.getAll(),
        studentService.getAll(),
        classService.getAll(),
        subjectService.getAll(),
        teacherService.getAll(),
        absenceService.getPendingJustifications(),
      ])
      setAbsences(a)
      setStudents(s)
      setClasses(c)
      setSubjects(sub)
      setTeachers(t)
      setPendingJustifications(pending)
      setLoading(false)
    } catch (e) {
      console.error('load error:', e)
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const studentMap = useMemo(
    () => Object.fromEntries(students.map((s) => [s.id, `${s.firstName} ${s.lastName}`])),
    [students]
  )
  const classMap = useMemo(() => Object.fromEntries(classes.map((c) => [c.id, c.name])), [classes])
  const subjectMap = useMemo(() => Object.fromEntries(subjects.map((s) => [s.id, s.name])), [subjects])
  const teacherMap = useMemo(
    () => Object.fromEntries(teachers.map((t) => [t.id, `${t.firstName} ${t.lastName}`])),
    [teachers]
  )

  const filtered = useMemo(() => {
    const q = debouncedSearch.toLowerCase()
    return absences.filter((a) => {
      const name = (studentMap[a.studentId] || '').toLowerCase()
      const matchSearch = !q || name.includes(q)
      const matchClass = classFilter === 'all' || a.classId === classFilter
      const matchSubject = subjectFilter === 'all' || a.subjectId === subjectFilter
      const matchStatus = statusFilter === 'all' || a.status === statusFilter
      const matchJustified =
        justifiedFilter === 'all' ||
        (justifiedFilter === 'yes' && a.justified) ||
        (justifiedFilter === 'no' && !a.justified)
      const matchStart = !startDate || a.date >= startDate
      const matchEnd = !endDate || a.date <= endDate
      return matchSearch && matchClass && matchSubject && matchStatus && matchJustified && matchStart && matchEnd
    })
  }, [absences, debouncedSearch, classFilter, subjectFilter, statusFilter, justifiedFilter, startDate, endDate, studentMap])

  const { page, setPage, totalPages, paginatedItems, total } = usePagination(filtered)

  useEffect(() => {
    setPage(1)
  }, [debouncedSearch, classFilter, subjectFilter, statusFilter, justifiedFilter, startDate, endDate, setPage])

  useEffect(() => {
    absenceService.getStats({}).then(setStats)
  }, [absences])

  const openEdit = (item) => {
    setEditing(item)
    setForm({
      status: item.status,
      justified: item.justified,
      justification: item.justification || '',
      note: item.note || '',
    })
    setDialogOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!editing) return
    setSaving(true)
    try {
      await absenceService.update(editing.id, {
        status: form.status,
        justified: form.justified,
        justification: form.justification || null,
        note: form.note,
      })
      toast.success('Absence mise à jour')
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
      await absenceService.remove(deleteTarget.id)
      toast.success('Absence supprimée')
      setDeleteTarget(null)
      await load()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setDeleting(false)
    }
  }

  const handleReview = async (approved) => {
    if (!reviewTarget) return
    setReviewing(true)
    try {
      await absenceService.updateJustification(reviewTarget.id, {
        justified: approved,
        justification: reviewTarget.justification,
      })
      toast.success(approved ? 'Justification approuvée' : 'Justification refusée')
      setReviewTarget(null)
      await load()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setReviewing(false)
    }
  }

  const statusVariant = {
    absent: 'danger',
    retard: 'warning',
    absent_journee: 'danger',
  }

  const columns = [
    {
      key: 'student',
      header: 'Élève',
      render: (row) => (
        <span className="font-medium">{studentMap[row.studentId] || '—'}</span>
      ),
    },
    { key: 'class', header: 'Classe', render: (row) => classMap[row.classId] || '—' },
    { key: 'subject', header: 'Matière', render: (row) => subjectMap[row.subjectId] || '—' },
    {
      key: 'status',
      header: 'Statut',
      render: (row) => (
        <Badge variant={statusVariant[row.status] || 'outline'}>
          {ABSENCE_STATUS_LABELS[row.status] || row.status}
        </Badge>
      ),
    },
    {
      key: 'time',
      header: 'Créneau',
      render: (row) =>
        row.startTime ? (
          <span className="text-xs text-muted-foreground">
            {row.startTime} – {row.endTime}
          </span>
        ) : (
          '—'
        ),
    },
    {
      key: 'justified',
      header: 'Justifié',
      render: (row) =>
        row.justified ? (
          <Badge variant="success">
            <CheckCircle2 className="mr-1 h-3 w-3" /> Oui
          </Badge>
        ) : row.justificationStatus === JUSTIFICATION_STATUSES.PENDING ? (
          <Badge variant="warning">
            <Inbox className="mr-1 h-3 w-3" /> En attente
          </Badge>
        ) : (
          <Badge variant="outline">
            <XCircle className="mr-1 h-3 w-3" /> Non
          </Badge>
        ),
    },
    { key: 'date', header: 'Date', render: (row) => formatShortDate(row.date) },
    {
      key: 'teacher',
      header: 'Enseignant',
      render: (row) => teacherMap[row.teacherId] || '—',
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex gap-1">
          <Button size="icon" variant="ghost" onClick={() => setDetailTarget(row)}>
            <Eye className="h-4 w-4" />
          </Button>
          <Button size="icon" variant="ghost" onClick={() => openEdit(row)}>
            <Pencil className="h-4 w-4" />
          </Button>
          <Button size="icon" variant="ghost" onClick={() => setDeleteTarget(row)}>
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div>
      <PageHeader title="Gestion des absences" description="Suivi et administration de toutes les absences" />

      {stats && (
        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Total absences" value={stats.total} icon={BarChart3} />
          <StatCard title="Absences" value={stats.byStatus.absent || 0} icon={XCircle} />
          <StatCard title="Retards" value={stats.byStatus.retard || 0} icon={BarChart3} />
          <StatCard title="Justifications à valider" value={pendingJustifications.length} icon={Inbox} />
        </div>
      )}

      {pendingJustifications.length > 0 && (
        <Card className="mb-6 border-amber-200 bg-amber-50/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Inbox className="h-4 w-4 text-amber-600" />
              Justifications en attente
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {pendingJustifications.map((a) => (
              <div
                key={a.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-border bg-white px-4 py-3 text-sm"
              >
                <div className="min-w-0">
                  <p className="font-medium">{studentMap[a.studentId] || '—'}</p>
                  <p className="text-xs text-muted-foreground">
                    {subjectMap[a.subjectId] || '—'} · {formatShortDate(a.date)}
                    {a.startTime ? ` · ${a.startTime}–${a.endTime}` : ''}
                  </p>
                  <p className="mt-1 text-xs italic text-muted-foreground">
                    {a.justification}
                  </p>
                  {a.attachment && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-primary">
                      <Paperclip className="h-3 w-3" /> Pièce jointe disponible
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button size="sm" onClick={() => setReviewTarget(a)}>
                    Examiner
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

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
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[140px]"><SelectValue placeholder="Statut" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Statuts</SelectItem>
                {Object.entries(ABSENCE_STATUS_LABELS).map(([k, v]) => (
                  <SelectItem key={k} value={k}>{v}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={justifiedFilter} onValueChange={setJustifiedFilter}>
              <SelectTrigger className="w-full sm:w-[140px]"><SelectValue placeholder="Justifié" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Justification</SelectItem>
                <SelectItem value="yes">Justifié</SelectItem>
                <SelectItem value="no">Non justifié</SelectItem>
              </SelectContent>
            </Select>
            <Input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full sm:w-[150px]"
              placeholder="Date début"
            />
            <Input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full sm:w-[150px]"
              placeholder="Date fin"
            />
          </div>
        }
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Modifier l'absence — {editing ? studentMap[editing.studentId] : ''}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-2">
              <Label>Statut</Label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(ABSENCE_STATUS_LABELS).map(([k, v]) => (
                    <SelectItem key={k} value={k}>{v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Justifié</Label>
              <Select
                value={form.justified ? 'yes' : 'no'}
                onValueChange={(v) => setForm({ ...form, justified: v === 'yes' })}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="yes">Oui</SelectItem>
                  <SelectItem value="no">Non</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Justification</Label>
              <Textarea
                value={form.justification}
                onChange={(e) => setForm({ ...form, justification: e.target.value })}
                placeholder="Motif de l'absence..."
              />
            </div>
            <div className="space-y-2">
              <Label>Note</Label>
              <Textarea
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                placeholder="Note interne..."
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Annuler
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? 'Enregistrement...' : 'Enregistrer'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(reviewTarget)} onOpenChange={(open) => !open && setReviewTarget(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Examiner la justification</DialogTitle>
          </DialogHeader>
          {reviewTarget && (
            <div className="space-y-4">
              <div className="rounded-xl bg-muted/50 p-4 text-sm">
                <p className="font-semibold">
                  {studentMap[reviewTarget.studentId]}
                  <span className="font-normal text-muted-foreground">
                    {' '}· {formatShortDate(reviewTarget.date)}
                  </span>
                </p>
                <p className="text-xs text-muted-foreground">
                  {subjectMap[reviewTarget.subjectId]} ·{' '}
                  {ABSENCE_STATUS_LABELS[reviewTarget.status] || reviewTarget.status}
                  {reviewTarget.startTime ? ` · ${reviewTarget.startTime}–${reviewTarget.endTime}` : ''}
                </p>
                <p className="mt-3 border-t border-border pt-3 italic">{reviewTarget.justification}</p>
                {reviewTarget.attachment && (
                  <div className="mt-3 border-t border-border pt-3">
                    <AttachmentView
                      attachment={reviewTarget.attachment}
                      name={reviewTarget.attachmentName}
                    />
                  </div>
                )}
              </div>
              <DialogFooter className="gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setReviewTarget(null)}
                >
                  Annuler
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  disabled={reviewing}
                  onClick={() => handleReview(false)}
                >
                  <XCircle className="mr-1 h-4 w-4" /> Refuser
                </Button>
                <Button type="button" disabled={reviewing} onClick={() => handleReview(true)}>
                  <CheckCircle2 className="mr-1 h-4 w-4" /> Approuver
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        description="Supprimer cette absence ?"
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
          { label: 'Enseignant', value: detailTarget ? teacherMap[detailTarget.teacherId] : '' },
          { label: 'Statut', value: detailTarget ? ABSENCE_STATUS_LABELS[detailTarget.status] || detailTarget.status : '' },
          {
            label: 'Créneau',
            value:
              detailTarget?.startTime
                ? `${detailTarget.startTime} – ${detailTarget.endTime}`
                : '—',
          },
          {
            label: 'Justifié',
            value: detailTarget ? (detailTarget.justified ? 'Oui' : 'Non') : '',
          },
          { label: 'Justification', value: detailTarget?.justification, full: true },
          { label: 'Note', value: detailTarget?.note, full: true },
          { label: 'Date', value: detailTarget ? formatShortDate(detailTarget.date) : '' },
        ]}
      />
    </div>
  )
}
