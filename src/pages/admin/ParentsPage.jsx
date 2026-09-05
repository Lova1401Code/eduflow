import { useCallback, useEffect, useMemo, useState } from 'react'
import { Eye, Pencil, Plus, Trash2, Users } from 'lucide-react'
import { toast } from 'sonner'
import { parentService } from '@/services/parentService'
import { studentService } from '@/services/studentService'
import { PageHeader } from '@/components/common/PageHeader'
import { DataTable } from '@/components/common/DataTable'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { DetailsDialog } from '@/components/common/DetailsDialog'
import { StatCard } from '@/components/common/StatCard'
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
import { getInitials } from '@/utils/format'

const emptyForm = {
  firstName: '',
  lastName: '',
  gender: 'F',
  email: '',
  phone: '',
  photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80',
  address: '',
  occupation: '',
  studentIds: [],
  createLogin: true,
}

export default function ParentsPage() {
  const [parents, setParents] = useState([])
  const [students, setStudents] = useState([])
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
      const [p, s] = await Promise.all([parentService.getAll(), studentService.getAll()])
      setParents(p)
      setStudents(s)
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
  const studentNames = useMemo(() => {
    const map = {}
    for (const p of parents) {
      map[p.id] = (p.studentIds || []).map((id) => studentMap[id]).filter(Boolean)
    }
    return map
  }, [parents, studentMap])

  const filtered = useMemo(() => {
    const q = debouncedSearch.toLowerCase()
    return parents.filter(
      (p) =>
        !q ||
        p.firstName.toLowerCase().includes(q) ||
        p.lastName.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q)
    )
  }, [parents, debouncedSearch])

  const { page, setPage, totalPages, paginatedItems, total } = usePagination(filtered)

  const toggleStudent = (studentId) => {
    setForm((f) => ({
      ...f,
      studentIds: f.studentIds.includes(studentId)
        ? f.studentIds.filter((id) => id !== studentId)
        : [...f.studentIds, studentId],
    }))
  }

  const openCreate = () => {
    setEditing(null)
    setForm({ ...emptyForm, studentIds: [] })
    setDialogOpen(true)
  }

  const openEdit = (parent) => {
    setEditing(parent)
    setForm({
      firstName: parent.firstName,
      lastName: parent.lastName,
      gender: parent.gender,
      email: parent.email,
      phone: parent.phone,
      photo: parent.photo,
      address: parent.address || '',
      occupation: parent.occupation || '',
      studentIds: parent.studentIds || [],
      createLogin: true,
    })
    setDialogOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = { ...form }
      if (editing) {
        await parentService.update(editing.id, payload)
        toast.success('Parent modifié')
      } else {
        await parentService.create(payload)
        toast.success('Parent ajouté')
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
      await parentService.remove(deleteTarget.id)
      toast.success('Parent supprimé')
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
    { key: 'phone', header: 'Téléphone' },
    { key: 'email', header: 'Email', cellClassName: 'max-w-[180px] truncate' },
    {
      key: 'students',
      header: 'Élèves',
      render: (row) => (
        <div className="flex max-w-[240px] flex-wrap gap-1">
          {(studentNames[row.id] || []).length ? (
            studentNames[row.id].map((name, i) => (
              <Badge key={i} variant="secondary">{name}</Badge>
            ))
          ) : (
            <span className="text-muted-foreground">—</span>
          )}
        </div>
      ),
    },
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
        title="Parents"
        description="Gérez les parents et leurs enfants"
        actions={<Button onClick={openCreate}><Plus className="h-4 w-4" /> Ajouter</Button>}
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total parents" value={parents.length} icon={Users} />
        <StatCard title="Élèves liés" value={new Set(parents.flatMap((p) => p.studentIds || [])).size} icon={Users} />
      </div>

      <DataTable
        columns={columns}
        data={paginatedItems}
        loading={loading}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Nom, email..."
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        total={total}
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'Modifier le parent' : 'Ajouter un parent'}</DialogTitle>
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
                  <SelectItem value="F">Femme</SelectItem>
                  <SelectItem value="M">Homme</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Email (identifiant de connexion)</Label>
              <Input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Téléphone</Label>
              <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Profession</Label>
              <Input value={form.occupation} onChange={(e) => setForm({ ...form, occupation: e.target.value })} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Adresse</Label>
              <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Photo (URL)</Label>
              <Input value={form.photo} onChange={(e) => setForm({ ...form, photo: e.target.value })} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Enfants (élèves liés)</Label>
              <div className="grid max-h-52 grid-cols-1 gap-1 overflow-y-auto rounded-xl border border-border p-2 sm:grid-cols-2">
                {students.map((s) => (
                  <label
                    key={s.id}
                    className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-accent"
                  >
                    <Checkbox
                      checked={form.studentIds.includes(s.id)}
                      onCheckedChange={() => toggleStudent(s.id)}
                    />
                    <span className="truncate">
                      {s.firstName} {s.lastName}
                      <span className="ml-1 text-xs text-muted-foreground">({s.matricule})</span>
                    </span>
                  </label>
                ))}
              </div>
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
          { label: 'Profession', value: detailTarget?.occupation },
          { label: 'Adresse', value: detailTarget?.address, full: true },
          {
            label: 'Enfants (élèves liés)',
            value: (studentNames[detailTarget?.id] || []).length
              ? studentNames[detailTarget?.id].join(', ')
              : '—',
            full: true,
          },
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
      </DetailsDialog>
    </div>
  )
}
