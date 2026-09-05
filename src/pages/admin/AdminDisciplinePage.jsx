import { useCallback, useEffect, useMemo, useState } from 'react'
import { Eye, Pencil, Plus, ShieldCheck, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { disciplineService, DISCIPLINE_TARGETS, DISCIPLINE_TARGET_LABELS } from '@/services/disciplineService'
import { PageHeader } from '@/components/common/PageHeader'
import { DataTable } from '@/components/common/DataTable'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { DetailsDialog } from '@/components/common/DetailsDialog'
import { StatCard } from '@/components/common/StatCard'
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
import { formatShortDate } from '@/utils/format'

const CATEGORIES = [
  'Règlement général',
  'Comportement',
  'Ponctualité',
  'Assiduité',
  'Tenue',
  'Sécurité',
]

const TARGET_BADGE_VARIANT = {
  students: 'warning',
  teachers: 'secondary',
  all: 'success',
}

const emptyForm = {
  title: '',
  category: 'Comportement',
  target: 'students',
  date: new Date().toISOString().slice(0, 10),
  author: '',
  description: '',
  published: true,
}

export default function AdminDisciplinePage() {
  const [disciplines, setDisciplines] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [targetFilter, setTargetFilter] = useState('all')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [detailTarget, setDetailTarget] = useState(null)

  const debouncedSearch = useDebounce(search)

  const load = useCallback(async () => {
    setLoading(true)
    setDisciplines(await disciplineService.getAll())
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const filtered = useMemo(() => {
    const q = debouncedSearch.toLowerCase()
    return disciplines.filter((d) => {
      const matchSearch =
        !q ||
        d.title.toLowerCase().includes(q) ||
        d.author.toLowerCase().includes(q)
      const matchTarget = targetFilter === 'all' || d.target === targetFilter
      return matchSearch && matchTarget
    })
  }, [disciplines, debouncedSearch, targetFilter])

  const { page, setPage, totalPages, paginatedItems, total } = usePagination(filtered)

  useEffect(() => {
    setPage(1)
  }, [debouncedSearch, targetFilter, setPage])

  const stats = useMemo(() => {
    const published = disciplines.filter((d) => d.published).length
    const drafts = disciplines.length - published
    const forStudents = disciplines.filter((d) => d.target === 'students' || d.target === 'all').length
    return { total: disciplines.length, published, drafts, forStudents }
  }, [disciplines])

  const openCreate = () => {
    setEditing(null)
    setForm({ ...emptyForm })
    setDialogOpen(true)
  }

  const openEdit = (item) => {
    setEditing(item)
    setForm({
      title: item.title,
      category: item.category,
      target: item.target,
      date: item.date,
      author: item.author,
      description: item.description || '',
      published: item.published,
    })
    setDialogOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editing) {
        await disciplineService.update(editing.id, form)
        toast.success('Discipline modifiée')
      } else {
        await disciplineService.create(form)
        toast.success(form.published ? 'Discipline ajoutée et envoyée aux concernés' : 'Discipline ajoutée (brouillon)')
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
      await disciplineService.remove(deleteTarget.id)
      toast.success('Discipline supprimée')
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
      key: 'title',
      header: 'Règle',
      cellClassName: 'max-w-[280px]',
      render: (row) => <span className="line-clamp-1 font-medium">{row.title}</span>,
    },
    { key: 'category', header: 'Catégorie', render: (row) => <Badge variant="secondary">{row.category}</Badge> },
    {
      key: 'target',
      header: 'Destinataires',
      render: (row) => <Badge variant={TARGET_BADGE_VARIANT[row.target]}>{DISCIPLINE_TARGET_LABELS[row.target]}</Badge>,
    },
    {
      key: 'published',
      header: 'Statut',
      render: (row) => (row.published ? <Badge variant="success">Publié</Badge> : <Badge variant="outline">Brouillon</Badge>),
    },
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
        title="Règles & Discipline"
        description="Règles de vie scolaire publiées aux élèves, parents et enseignants"
        actions={<Button onClick={openCreate}><Plus className="h-4 w-4" /> Nouvelle règle</Button>}
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total règles" value={stats.total} icon={ShieldCheck} />
        <StatCard title="Publiées" value={stats.published} icon={ShieldCheck} />
        <StatCard title="Brouillons" value={stats.drafts} icon={ShieldCheck} />
        <StatCard title="Pour les élèves" value={stats.forStudents} icon={ShieldCheck} />
      </div>

      <DataTable
        columns={columns}
        data={paginatedItems}
        loading={loading}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Titre ou auteur..."
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        total={total}
        filters={
          <Select value={targetFilter} onValueChange={setTargetFilter}>
            <SelectTrigger className="w-full sm:w-[200px]">
              <SelectValue placeholder="Destinataires" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous</SelectItem>
              {DISCIPLINE_TARGETS.map((t) => (
                <SelectItem key={t} value={t}>{DISCIPLINE_TARGET_LABELS[t]}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'Modifier la règle' : 'Nouvelle règle de discipline'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label>Titre</Label>
              <Input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Catégorie</Label>
              <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Destinataires</Label>
              <Select value={form.target} onValueChange={(v) => setForm({ ...form, target: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {DISCIPLINE_TARGETS.map((t) => (
                    <SelectItem key={t} value={t}>{DISCIPLINE_TARGET_LABELS[t]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Date</Label>
              <Input type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Auteur</Label>
              <Input required value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Description</Label>
              <Textarea required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={5} />
            </div>
            <div className="flex items-center gap-2 sm:col-span-2">
              <Checkbox
                id="published"
                checked={form.published}
                onCheckedChange={(v) => setForm({ ...form, published: Boolean(v) })}
              />
              <Label htmlFor="published" className="cursor-pointer">
                Publier et envoyer aux destinataires
              </Label>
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
        description={`Supprimer la règle « ${deleteTarget?.title} » ?`}
        onConfirm={handleDelete}
        loading={deleting}
      />

      <DetailsDialog
        open={Boolean(detailTarget)}
        onOpenChange={(o) => !o && setDetailTarget(null)}
        title={`Détails — ${detailTarget?.title}`}
        fields={[
          { label: 'Catégorie', value: detailTarget?.category },
          { label: 'Destinataires', value: detailTarget ? DISCIPLINE_TARGET_LABELS[detailTarget.target] : '' },
          { label: 'Statut', value: detailTarget?.published ? 'Publié' : 'Brouillon' },
          { label: 'Auteur', value: detailTarget?.author },
          { label: 'Date', value: detailTarget ? formatShortDate(detailTarget.date) : '' },
          { label: 'Description', value: detailTarget?.description, full: true },
        ]}
      />
    </div>
  )
}
