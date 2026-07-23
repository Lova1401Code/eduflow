import { useCallback, useEffect, useMemo, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { teacherService } from '@/services/teacherService'
import { subjectService } from '@/services/subjectService'
import { PageHeader } from '@/components/common/PageHeader'
import { DataTable } from '@/components/common/DataTable'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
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
  photo: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80',
  bio: '',
}

export default function TeachersPage() {
  const [teachers, setTeachers] = useState([])
  const [subjects, setSubjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const debouncedSearch = useDebounce(search)

  const load = useCallback(async () => {
    setLoading(true)
    const [t, s] = await Promise.all([teacherService.getAll(), subjectService.getAll()])
    setTeachers(t)
    setSubjects(s)
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const subjectMap = useMemo(() => Object.fromEntries(subjects.map((s) => [s.id, s.name])), [subjects])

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
    setForm({ ...emptyForm, subjectIds: subjects[0] ? [subjects[0].id] : [] })
    setDialogOpen(true)
  }

  const openEdit = (teacher) => {
    setEditing(teacher)
    setForm({
      firstName: teacher.firstName,
      lastName: teacher.lastName,
      gender: teacher.gender,
      email: teacher.email,
      phone: teacher.phone,
      subjectIds: teacher.subjectIds || [],
      photo: teacher.photo,
      bio: teacher.bio || '',
    })
    setDialogOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editing) {
        await teacherService.update(editing.id, form)
        toast.success('Enseignant modifié')
      } else {
        await teacherService.create({ ...form, hireDate: new Date().toISOString().slice(0, 10) })
        toast.success('Enseignant ajouté')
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
      header: 'Matière',
      render: (row) => (
        <div className="flex flex-wrap gap-1">
          {(row.subjectIds || []).map((id) => (
            <Badge key={id} variant="secondary">{subjectMap[id] || id}</Badge>
          ))}
        </div>
      ),
    },
    { key: 'phone', header: 'Téléphone' },
    { key: 'email', header: 'Email', cellClassName: 'max-w-[180px] truncate' },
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
        title="Enseignants"
        description="Équipe pédagogique"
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
        <DialogContent>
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
              <Label>Email</Label>
              <Input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Téléphone</Label>
              <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Matière principale</Label>
              <Select
                value={form.subjectIds[0] || ''}
                onValueChange={(v) => setForm({ ...form, subjectIds: [v] })}
              >
                <SelectTrigger><SelectValue placeholder="Matière" /></SelectTrigger>
                <SelectContent>
                  {subjects.map((s) => (
                    <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Photo (URL)</Label>
              <Input value={form.photo} onChange={(e) => setForm({ ...form, photo: e.target.value })} />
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
    </div>
  )
}
