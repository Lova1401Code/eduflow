import { useCallback, useEffect, useMemo, useState } from 'react'
import { Eye, Pencil, Plus, RefreshCw, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { studentService } from '@/services/studentService'
import { classService } from '@/services/classService'
import { userService } from '@/services/userService'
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
import { useDebounce } from '@/hooks/useDebounce'
import { usePagination } from '@/hooks/usePagination'
import { STUDENT_STATUSES, STUDENT_STATUS_LABELS } from '@/utils/constants'
import { getInitials } from '@/utils/format'

const emptyForm = {
  firstName: '',
  lastName: '',
  gender: 'M',
  classId: '',
  phone: '',
  email: '',
  photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
  status: 'actif',
  birthDate: '',
  address: '',
  createLogin: true,
}

export default function StudentsPage() {
  const [students, setStudents] = useState([])
  const [classes, setClasses] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [classFilter, setClassFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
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
      const [s, c] = await Promise.all([studentService.getAll(), classService.getAll()])
      setStudents(s)
      setClasses(c)
      setLoading(false)
    } catch (e) {
      console.error('load error:', e)
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const classMap = useMemo(() => Object.fromEntries(classes.map((c) => [c.id, c.name])), [classes])

  const filtered = useMemo(() => {
    return students.filter((s) => {
      const q = debouncedSearch.toLowerCase()
      const matchSearch =
        !q ||
        s.firstName.toLowerCase().includes(q) ||
        s.lastName.toLowerCase().includes(q) ||
        s.matricule.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q)
      const matchClass = classFilter === 'all' || s.classId === classFilter
      const matchStatus = statusFilter === 'all' || s.status === statusFilter
      return matchSearch && matchClass && matchStatus
    })
  }, [students, debouncedSearch, classFilter, statusFilter])

  const { page, setPage, totalPages, paginatedItems, total } = usePagination(filtered)

  useEffect(() => {
    setPage(1)
  }, [debouncedSearch, classFilter, statusFilter, setPage])

  const openCreate = () => {
    setEditing(null)
    setForm({ ...emptyForm, classId: classes[0]?.id || '', createLogin: true })
    setDialogOpen(true)
  }

  const openEdit = (student) => {
    setEditing(student)
    setForm({
      firstName: student.firstName,
      lastName: student.lastName,
      gender: student.gender,
      classId: student.classId,
      phone: student.phone,
      email: student.email,
      photo: student.photo,
      status: student.status,
      birthDate: student.birthDate || '',
      address: student.address || '',
      createLogin: true,
    })
    setDialogOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editing) {
        await studentService.update(editing.id, form)
        toast.success('Élève modifié')
      } else {
        const matricule = `EF-2026-${String(students.length + 1).padStart(3, '0')}`
        const created = await studentService.create({ ...form, matricule, enrolledAt: new Date().toISOString().slice(0, 10) })
        if (form.createLogin) {
          try {
            await userService.createAccount({
              firstName: form.firstName,
              lastName: form.lastName,
              email: form.email,
              role: 'student',
              phone: form.phone,
              avatar: form.photo,
              studentId: created.id,
            })
          } catch (err) {
            toast.error(`Élève ajouté mais compte non créé : ${err.message}`)
          }
        }
        toast.success('Élève ajouté')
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
      await studentService.remove(deleteTarget.id)
      toast.success('Élève supprimé')
      setDeleteTarget(null)
      await load()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setDeleting(false)
    }
  }

  const handleRegenerate = async (studentId) => {
    try {
      await studentService.regenerateLinkCode(studentId)
      toast.success('Code de liaison régénéré')
      await load()
    } catch (err) {
      toast.error(err.message)
    }
  }

  const statusVariant = { actif: 'success', inactif: 'warning', diplômé: 'secondary' }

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
    { key: 'matricule', header: 'Matricule' },
    { key: 'lastName', header: 'Nom' },
    { key: 'firstName', header: 'Prénom' },
    { key: 'class', header: 'Classe', render: (row) => classMap[row.classId] || '—' },
    {
      key: 'linkCode',
      header: 'Code de liaison',
      render: (row) => (
        <div className="flex items-center gap-1">
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
            {row.linkCode || '—'}
          </code>
          <Button
            size="icon"
            variant="ghost"
            title="Régénérer le code"
            onClick={() => handleRegenerate(row.id)}
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
    { key: 'phone', header: 'Téléphone' },
    { key: 'email', header: 'Email', cellClassName: 'max-w-[180px] truncate' },
    {
      key: 'status',
      header: 'Statut',
      render: (row) => (
        <Badge variant={statusVariant[row.status] || 'outline'}>
          {STUDENT_STATUS_LABELS[row.status] || row.status}
        </Badge>
      ),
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
      <PageHeader
        title="Élèves"
        description="Gérez les inscriptions et fiches élèves"
        actions={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" /> Ajouter
          </Button>
        }
      />

      <DataTable
        columns={columns}
        data={paginatedItems}
        loading={loading}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Nom, matricule, email..."
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        total={total}
        filters={
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            <Select value={classFilter} onValueChange={setClassFilter}>
              <SelectTrigger className="w-full sm:w-[140px]">
                <SelectValue placeholder="Classe" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes classes</SelectItem>
                {classes.map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[140px]">
                <SelectValue placeholder="Statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous statuts</SelectItem>
                {Object.entries(STUDENT_STATUS_LABELS).map(([k, v]) => (
                  <SelectItem key={k} value={k}>{v}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        }
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{editing ? 'Modifier l\'élève' : 'Ajouter un élève'}</DialogTitle>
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
                  <SelectItem value="M">Garçon</SelectItem>
                  <SelectItem value="F">Fille</SelectItem>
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
              <Label>Téléphone</Label>
              <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Statut</Label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.values(STUDENT_STATUSES).map((s) => (
                    <SelectItem key={s} value={s}>{STUDENT_STATUS_LABELS[s]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Date de naissance</Label>
              <Input type="date" value={form.birthDate} onChange={(e) => setForm({ ...form, birthDate: e.target.value })} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Photo (URL)</Label>
              <Input value={form.photo} onChange={(e) => setForm({ ...form, photo: e.target.value })} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Adresse</Label>
              <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </div>
            {!editing && (
              <label className="flex items-center gap-2 rounded-xl border border-border p-3 sm:col-span-2">
                <Checkbox
                  checked={form.createLogin}
                  onCheckedChange={(v) => setForm({ ...form, createLogin: Boolean(v) })}
                />
                <span className="text-sm font-medium">
                  Créer un compte de connexion (mot de passe : 123456)
                </span>
              </label>
            )}
            <DialogFooter className="sm:col-span-2">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Annuler</Button>
              <Button type="submit" disabled={saving}>{saving ? 'Enregistrement...' : 'Enregistrer'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        description={`Supprimer ${deleteTarget?.firstName} ${deleteTarget?.lastName} ?`}
        onConfirm={handleDelete}
        loading={deleting}
      />

      <DetailsDialog
        open={Boolean(detailTarget)}
        onOpenChange={(open) => !open && setDetailTarget(null)}
        title={`Détails — ${detailTarget?.firstName} ${detailTarget?.lastName}`}
        fields={[
          { label: 'Matricule', value: detailTarget?.matricule },
          { label: 'Genre', value: detailTarget?.gender === 'M' ? 'Garçon' : 'Fille' },
          { label: 'Classe', value: classMap[detailTarget?.classId] },
          { label: 'Code de liaison', value: detailTarget?.linkCode },
          { label: 'Téléphone', value: detailTarget?.phone },
          { label: 'Email', value: detailTarget?.email },
          { label: 'Statut', value: STUDENT_STATUS_LABELS[detailTarget?.status] || detailTarget?.status },
          { label: 'Date de naissance', value: detailTarget?.birthDate },
          { label: "Date d'inscription", value: detailTarget?.enrolledAt },
          { label: 'Adresse', value: detailTarget?.address, full: true },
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
            <p className="text-sm text-muted-foreground">{detailTarget?.matricule}</p>
          </div>
        </div>
      </DetailsDialog>
    </div>
  )
}
