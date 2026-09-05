import { useCallback, useEffect, useMemo, useState } from 'react'
import { Eye, Newspaper, Pencil, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { newsService } from '@/services/newsService'
import { PageHeader } from '@/components/common/PageHeader'
import { DataTable } from '@/components/common/DataTable'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { DetailsDialog } from '@/components/common/DetailsDialog'
import { StatCard } from '@/components/common/StatCard'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useDebounce } from '@/hooks/useDebounce'
import { usePagination } from '@/hooks/usePagination'
import { formatShortDate } from '@/utils/format'

const CATEGORIES = [
  'Actualités',
  'Événements',
  'Communiqués',
  'Résultats',
  'Concours',
  'Sorties pédagogiques',
]

const DEFAULT_IMAGE =
  'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=800&q=80'

const emptyForm = {
  title: '',
  category: 'Actualités',
  date: new Date().toISOString().slice(0, 10),
  author: '',
  excerpt: '',
  content: '',
  image: DEFAULT_IMAGE,
}

export default function AdminNewsPage() {
  const [news, setNews] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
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
      setNews(await newsService.getAll())
      setLoading(false)
    } catch (e) {
      console.error('load error:', e)
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const filtered = useMemo(() => {
    const q = debouncedSearch.toLowerCase()
    return news.filter((n) => {
      const matchSearch =
        !q ||
        n.title.toLowerCase().includes(q) ||
        n.author.toLowerCase().includes(q)
      const matchCategory = categoryFilter === 'all' || n.category === categoryFilter
      return matchSearch && matchCategory
    })
  }, [news, debouncedSearch, categoryFilter])

  const { page, setPage, totalPages, paginatedItems, total } = usePagination(filtered)

  useEffect(() => {
    setPage(1)
  }, [debouncedSearch, categoryFilter, setPage])

  const categories = useMemo(() => {
    const counts = {}
    for (const n of news) counts[n.category] = (counts[n.category] || 0) + 1
    return counts
  }, [news])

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
      date: item.date,
      author: item.author,
      excerpt: item.excerpt || '',
      content: item.content || '',
      image: item.image || DEFAULT_IMAGE,
    })
    setDialogOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editing) {
        await newsService.update(editing.id, form)
        toast.success('Publication modifiée')
      } else {
        await newsService.create(form)
        toast.success('Publication ajoutée')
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
      await newsService.remove(deleteTarget.id)
      toast.success('Publication supprimée')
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
      key: 'image',
      header: 'Image',
      render: (row) => (
        <img src={row.image} alt="" className="h-10 w-14 rounded-lg object-cover" />
      ),
    },
    { key: 'title', header: 'Titre', cellClassName: 'max-w-[260px]', render: (row) => <span className="line-clamp-1 font-medium">{row.title}</span> },
    { key: 'category', header: 'Catégorie', render: (row) => <Badge variant="secondary">{row.category}</Badge> },
    { key: 'author', header: 'Auteur' },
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
        title="Publications"
        description="Gérez les actualités affichées sur le site"
        actions={<Button onClick={openCreate}><Plus className="h-4 w-4" /> Nouvelle publication</Button>}
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total publications" value={news.length} icon={Newspaper} />
        {CATEGORIES.slice(0, 3).map((cat) => (
          <StatCard key={cat} title={cat} value={categories[cat] || 0} icon={Newspaper} />
        ))}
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
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Catégorie" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes catégories</SelectItem>
              {CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'Modifier la publication' : 'Nouvelle publication'}</DialogTitle>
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
              <Label>Date</Label>
              <Input type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Auteur</Label>
              <Input required value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Résumé (accroche)</Label>
              <Textarea value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} rows={2} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Contenu</Label>
              <Textarea required value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} rows={6} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Image (URL)</Label>
              <Input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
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
        description={`Supprimer la publication « ${deleteTarget?.title} » ?`}
        onConfirm={handleDelete}
        loading={deleting}
      />

      <DetailsDialog
        open={Boolean(detailTarget)}
        onOpenChange={(o) => !o && setDetailTarget(null)}
        title={`Détails — ${detailTarget?.title}`}
        fields={[
          { label: 'Catégorie', value: detailTarget?.category },
          { label: 'Auteur', value: detailTarget?.author },
          { label: 'Date', value: detailTarget ? formatShortDate(detailTarget.date) : '' },
          { label: 'Résumé', value: detailTarget?.excerpt, full: true },
          { label: 'Contenu', value: detailTarget?.content, full: true },
        ]}
      >
        {detailTarget?.image && (
          <img
            src={detailTarget.image}
            alt={detailTarget.title}
            className="h-40 w-full rounded-xl object-cover"
          />
        )}
      </DetailsDialog>
    </div>
  )
}
