import { useCallback, useEffect, useMemo, useState } from 'react'
import { Eye, Pencil, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { classService } from '@/services/classService'
import { teacherService } from '@/services/teacherService'
import { PageHeader } from '@/components/common/PageHeader'
import { DataTable } from '@/components/common/DataTable'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { DetailsDialog } from '@/components/common/DetailsDialog'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { usePagination } from '@/hooks/usePagination'

const emptyForm = { name: '', level: 'Collège', room: '', teacherId: '', capacity: 35 }

export default function ClassesPage() {
  const [classes, setClasses] = useState([])
  const [teachers, setTeachers] = useState([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [detailTarget, setDetailTarget] = useState(null)

  const load = useCallback(async () => {
    try {
      setLoading(true)
      const [c, t] = await Promise.all([classService.getAll(), teacherService.getAll()])
      setClasses(c)
      setTeachers(t)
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

  const { page, setPage, totalPages, paginatedItems, total } = usePagination(classes)

  const openCreate = () => {
    setEditing(null)
    setForm({ ...emptyForm, teacherId: teachers[0]?.id || '' })
    setDialogOpen(true)
  }

  const openEdit = (item) => {
    setEditing(item)
    setForm({
      name: item.name,
      level: item.level,
      room: item.room,
      teacherId: item.teacherId,
      capacity: item.capacity || 35,
    })
    setDialogOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editing) {
        await classService.update(editing.id, form)
        toast.success('Classe modifiée')
      } else {
        await classService.create(form)
        toast.success('Classe ajoutée')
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
      await classService.remove(deleteTarget.id)
      toast.success('Classe supprimée')
      setDeleteTarget(null)
      await load()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setDeleting(false)
    }
  }

  const columns = [
    { key: 'name', header: 'Classe' },
    { key: 'level', header: 'Niveau' },
    { key: 'teacher', header: 'Responsable', render: (row) => teacherMap[row.teacherId] || '—' },
    { key: 'studentCount', header: 'Nb élèves', render: (row) => row.studentCount ?? 0 },
    { key: 'room', header: 'Salle' },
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
        title="Classes"
        description="Niveaux et salles"
        actions={<Button onClick={openCreate}><Plus className="h-4 w-4" /> Ajouter</Button>}
      />

      <DataTable
        columns={columns}
        data={paginatedItems}
        loading={loading}
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        total={total}
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Modifier la classe' : 'Ajouter une classe'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="grid gap-4">
            <div className="space-y-2">
              <Label>Nom</Label>
              <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Niveau</Label>
              <Select value={form.level} onValueChange={(v) => setForm({ ...form, level: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Collège">Collège</SelectItem>
                  <SelectItem value="Lycée">Lycée</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Salle</Label>
              <Input required value={form.room} onChange={(e) => setForm({ ...form, room: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Responsable</Label>
              <Select value={form.teacherId} onValueChange={(v) => setForm({ ...form, teacherId: v })}>
                <SelectTrigger><SelectValue placeholder="Enseignant" /></SelectTrigger>
                <SelectContent>
                  {teachers.map((t) => (
                    <SelectItem key={t.id} value={t.id}>{t.firstName} {t.lastName}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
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
        description={`Supprimer la classe ${deleteTarget?.name} ?`}
        onConfirm={handleDelete}
        loading={deleting}
      />

      <DetailsDialog
        open={Boolean(detailTarget)}
        onOpenChange={(o) => !o && setDetailTarget(null)}
        title={`Détails — ${detailTarget?.name}`}
        fields={[
          { label: 'Niveau', value: detailTarget?.level },
          { label: 'Responsable', value: teacherMap[detailTarget?.teacherId] },
          { label: 'Salle', value: detailTarget?.room },
          { label: 'Capacité', value: detailTarget?.capacity ? `${detailTarget.capacity} élèves` : '—' },
          { label: "Nombre d'élèves", value: detailTarget?.studentCount ?? 0 },
        ]}
      />
    </div>
  )
}
