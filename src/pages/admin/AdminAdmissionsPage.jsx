import { useCallback, useEffect, useMemo, useState } from 'react'
import { Check, Eye, FileCheck2, Pencil, Plus, Trash2, UserPlus, X } from 'lucide-react'
import { toast } from 'sonner'
import { admissionService } from '@/services/admissionService'
import { examResultService } from '@/services/examResultService'
import { studentService } from '@/services/studentService'
import { classService } from '@/services/classService'
import { userService } from '@/services/userService'
import { paymentService } from '@/services/paymentService'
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useDebounce } from '@/hooks/useDebounce'
import { usePagination } from '@/hooks/usePagination'
import { ADMISSION_STATUSES, ADMISSION_STATUS_LABELS, EXAMS } from '@/utils/constants'
import { getInitials } from '@/utils/format'
import { generateTemporaryPassword } from '@/utils/academic'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

const YEARS = ['2024', '2025', '2026']

const emptyRequest = {
  firstName: '',
  lastName: '',
  gender: 'M',
  birthDate: '',
  phone: '',
  email: '',
  parentName: '',
  levelRequested: '',
  exam: EXAMS[0],
  year: YEARS[0],
  status: ADMISSION_STATUSES.PENDING,
  notes: '',
}

const emptyResult = {
  exam: EXAMS[0],
  year: YEARS[0],
  rate: '',
  mentions: '',
  published: true,
}

const statusVariant = {
  [ADMISSION_STATUSES.PENDING]: 'warning',
  [ADMISSION_STATUSES.ADMITTED]: 'success',
  [ADMISSION_STATUSES.REFUSED]: 'danger',
}

export default function AdminAdmissionsPage() {
  const [tab, setTab] = useState('requests')
  const [requests, setRequests] = useState([])
  const [results, setResults] = useState([])
  const [classes, setClasses] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [examFilter, setExamFilter] = useState('all')
  const [requestDialogOpen, setRequestDialogOpen] = useState(false)
  const [editingRequest, setEditingRequest] = useState(null)
  const [requestForm, setRequestForm] = useState(emptyRequest)
  const [resultDialogOpen, setResultDialogOpen] = useState(false)
  const [editingResult, setEditingResult] = useState(null)
  const [resultForm, setResultForm] = useState(emptyResult)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [detailTarget, setDetailTarget] = useState(null)
  const [convertTarget, setConvertTarget] = useState(null)
  const [convertClassId, setConvertClassId] = useState('')
  const [convertCreateLogin, setConvertCreateLogin] = useState(true)
  const [converting, setConverting] = useState(false)
  const [convertedResult, setConvertedResult] = useState(null)

  const debouncedSearch = useDebounce(search)

  const load = useCallback(async () => {
    try {
      setLoading(true)
      const [r, res, c] = await Promise.all([
        admissionService.getAll(),
        examResultService.getAll(),
        classService.getAll(),
      ])
      setRequests(r)
      setResults(res)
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

  const counts = useMemo(() => {
    const c = { total: requests.length, pending: 0, admitted: 0, refused: 0 }
    for (const r of requests) {
      if (r.status === ADMISSION_STATUSES.PENDING) c.pending += 1
      else if (r.status === ADMISSION_STATUSES.ADMITTED) c.admitted += 1
      else if (r.status === ADMISSION_STATUSES.REFUSED) c.refused += 1
    }
    return c
  }, [requests])

  const filtered = useMemo(() => {
    const q = debouncedSearch.toLowerCase()
    return requests.filter((r) => {
      const matchSearch =
        !q ||
        r.firstName.toLowerCase().includes(q) ||
        r.lastName.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        (r.parentName || '').toLowerCase().includes(q)
      const matchStatus = statusFilter === 'all' || r.status === statusFilter
      const matchExam = examFilter === 'all' || r.exam === examFilter
      return matchSearch && matchStatus && matchExam
    })
  }, [requests, debouncedSearch, statusFilter, examFilter])

  const { page, setPage, totalPages, paginatedItems, total } = usePagination(filtered)

  useEffect(() => {
    setPage(1)
  }, [debouncedSearch, statusFilter, examFilter, setPage])

  const openCreateRequest = () => {
    setEditingRequest(null)
    setRequestForm({ ...emptyRequest })
    setRequestDialogOpen(true)
  }

  const openEditRequest = (request) => {
    setEditingRequest(request)
    setRequestForm({
      firstName: request.firstName,
      lastName: request.lastName,
      gender: request.gender,
      birthDate: request.birthDate || '',
      phone: request.phone || '',
      email: request.email,
      parentName: request.parentName || '',
      levelRequested: request.levelRequested || '',
      exam: request.exam,
      year: request.year,
      status: request.status,
      notes: request.notes || '',
    })
    setRequestDialogOpen(true)
  }

  const handleSaveRequest = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editingRequest) {
        await admissionService.update(editingRequest.id, requestForm)
        toast.success('Candidature modifiée')
      } else {
        await admissionService.create(requestForm)
        toast.success('Candidature ajoutée')
      }
      setRequestDialogOpen(false)
      await load()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleStatusChange = async (request, status) => {
    try {
      await admissionService.setStatus(request.id, status)
      toast.success(`Candidature ${ADMISSION_STATUS_LABELS[status].toLowerCase()}`)
      await load()
    } catch (err) {
      toast.error(err.message)
    }
  }

  const openConvert = (request) => {
    setConvertTarget(request)
    setConvertClassId(classes[0]?.id || '')
    setConvertCreateLogin(true)
  }

  const handleConvert = async () => {
    if (!convertTarget || !convertClassId) return
    setConverting(true)
    try {
      const matricule = `EF-2026-${String(requests.length + 1).padStart(3, '0')}`
      const student = await studentService.create({
        firstName: convertTarget.firstName,
        lastName: convertTarget.lastName,
        gender: convertTarget.gender,
        classId: convertClassId,
        phone: convertTarget.phone || '',
        email: convertTarget.email,
        photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
        status: 'actif',
        birthDate: convertTarget.birthDate || '',
        address: '',
        matricule,
        enrolledAt: new Date().toISOString().slice(0, 10),
      })
      await paymentService.createExpectedPayments({
        studentId: student.id,
        classId: convertClassId,
      })
      if (convertCreateLogin) {
        try {
          const tempPassword = generateTemporaryPassword()
          await userService.createAccount({
            firstName: convertTarget.firstName,
            lastName: convertTarget.lastName,
            email: convertTarget.email,
            role: 'student',
            phone: convertTarget.phone || '',
            avatar: student.photo,
            studentId: student.id,
            password: tempPassword,
            mustChangePassword: true,
          })
          setConvertedResult({ name: `${student.firstName} ${student.lastName}`, password: tempPassword })
        } catch (err) {
          toast.error(`Élève créé mais compte non créé : ${err.message}`)
        }
      }
      await admissionService.update(convertTarget.id, { studentId: student.id })
      toast.success(`${convertTarget.firstName} ${convertTarget.lastName} inscrit comme élève`)
      setConvertTarget(null)
      await load()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setConverting(false)
    }
  }

  const handleDeleteRequest = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await admissionService.remove(deleteTarget.id)
      toast.success('Candidature supprimée')
      setDeleteTarget(null)
      await load()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setDeleting(false)
    }
  }

  const openCreateResult = () => {
    setEditingResult(null)
    setResultForm({ ...emptyResult })
    setResultDialogOpen(true)
  }

  const openEditResult = (result) => {
    setEditingResult(result)
    setResultForm({
      exam: result.exam,
      year: result.year,
      rate: result.rate,
      mentions: result.mentions || '',
      published: result.published,
    })
    setResultDialogOpen(true)
  }

  const handleSaveResult = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editingResult) {
        await examResultService.update(editingResult.id, resultForm)
        toast.success('Résultat modifié')
      } else {
        await examResultService.create(resultForm)
        toast.success('Résultat ajouté')
      }
      setResultDialogOpen(false)
      await load()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleTogglePublished = async (result) => {
    try {
      await examResultService.update(result.id, { published: !result.published })
      await load()
    } catch (err) {
      toast.error(err.message)
    }
  }

  const handleDeleteResult = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await examResultService.remove(deleteTarget.id)
      toast.success('Résultat supprimé')
      setDeleteTarget(null)
      await load()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setDeleting(false)
    }
  }

  const requestColumns = [
    {
      key: 'candidate',
      header: 'Candidat',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Avatar className="h-8 w-8">
            <AvatarImage src={row.photo} />
            <AvatarFallback>{getInitials(row.firstName, row.lastName)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate font-medium">{row.firstName} {row.lastName}</p>
            <p className="truncate text-xs text-muted-foreground">{row.parentName}</p>
          </div>
        </div>
      ),
    },
    { key: 'levelRequested', header: 'Niveau demandé', render: (row) => row.levelRequested || '—' },
    { key: 'exam', header: 'Examen', render: (row) => <Badge variant="secondary">{row.exam}</Badge> },
    { key: 'year', header: 'Année' },
    { key: 'phone', header: 'Téléphone' },
    { key: 'email', header: 'Email', cellClassName: 'max-w-[180px] truncate' },
    {
      key: 'status',
      header: 'Statut',
      render: (row) => (
        <div className="flex flex-col items-start gap-1">
          <Badge variant={statusVariant[row.status] || 'secondary'}>
            {ADMISSION_STATUS_LABELS[row.status] || row.status}
          </Badge>
          {row.studentId && <Badge variant="outline">Converti en élève</Badge>}
        </div>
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
          {row.status === ADMISSION_STATUSES.ADMITTED && !row.studentId && (
            <Button size="icon" variant="ghost" title="Convertir en élève" onClick={() => openConvert(row)}>
              <UserPlus className="h-4 w-4 text-indigo-600" />
            </Button>
          )}
          {row.status !== ADMISSION_STATUSES.ADMITTED && (
            <Button size="icon" variant="ghost" title="Admettre" onClick={() => handleStatusChange(row, ADMISSION_STATUSES.ADMITTED)}>
              <Check className="h-4 w-4 text-emerald-600" />
            </Button>
          )}
          {row.status !== ADMISSION_STATUSES.REFUSED && (
            <Button size="icon" variant="ghost" title="Refuser" onClick={() => handleStatusChange(row, ADMISSION_STATUSES.REFUSED)}>
              <X className="h-4 w-4 text-destructive" />
            </Button>
          )}
          <Button size="icon" variant="ghost" onClick={() => openEditRequest(row)}>
            <Pencil className="h-4 w-4" />
          </Button>
          <Button size="icon" variant="ghost" onClick={() => setDeleteTarget(row)}>
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      ),
    },
  ]

  const resultColumns = [
    { key: 'exam', header: 'Examen', render: (row) => <Badge variant="secondary">{row.exam}</Badge> },
    { key: 'year', header: 'Année' },
    { key: 'rate', header: 'Taux de réussite', render: (row) => <span className="font-semibold">{row.rate}</span> },
    { key: 'mentions', header: 'Mentions' },
    {
      key: 'published',
      header: 'Publié',
      render: (row) => (
        <Button
          size="sm"
          variant={row.published ? 'default' : 'outline'}
          onClick={() => handleTogglePublished(row)}
        >
          {row.published ? 'Publié' : 'Brouillon'}
        </Button>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex gap-1">
          <Button size="icon" variant="ghost" onClick={() => openEditResult(row)}>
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
        title="Admissions"
        description="Gérez les candidatures et les résultats d'examens (CEPE, BEPC, Baccalauréat)"
        actions={
          tab === 'requests' ? (
            <Button onClick={openCreateRequest}>
              <Plus className="h-4 w-4" /> Nouvelle candidature
            </Button>
          ) : (
            <Button onClick={openCreateResult}>
              <Plus className="h-4 w-4" /> Ajouter un résultat
            </Button>
          )
        }
      />

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="requests">Candidatures</TabsTrigger>
          <TabsTrigger value="results">Résultats d'examens</TabsTrigger>
        </TabsList>

        <TabsContent value="requests">
          <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard title="Total candidatures" value={counts.total} icon={FileCheck2} />
            <StatCard title="En attente" value={counts.pending} icon={FileCheck2} />
            <StatCard title="Admis" value={counts.admitted} icon={FileCheck2} />
            <StatCard title="Refusés" value={counts.refused} icon={FileCheck2} />
          </div>

          <DataTable
            columns={requestColumns}
            data={paginatedItems}
            loading={loading}
            search={search}
            onSearchChange={setSearch}
            searchPlaceholder="Nom, email, parent..."
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
            total={total}
            emptyTitle="Aucune candidature"
            emptyDescription="Ajoutez une candidature ou attendez les demandes du formulaire public."
            filters={
              <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-full sm:w-[150px]">
                    <SelectValue placeholder="Statut" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous statuts</SelectItem>
                    {Object.entries(ADMISSION_STATUS_LABELS).map(([k, v]) => (
                      <SelectItem key={k} value={k}>{v}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={examFilter} onValueChange={setExamFilter}>
                  <SelectTrigger className="w-full sm:w-[150px]">
                    <SelectValue placeholder="Examen" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous examens</SelectItem>
                    {EXAMS.map((e) => (
                      <SelectItem key={e} value={e}>{e}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            }
          />
        </TabsContent>

        <TabsContent value="results">
          <DataTable
            columns={resultColumns}
            data={results}
            loading={loading}
            emptyTitle="Aucun résultat d'examen"
            emptyDescription="Ajoutez un résultat (CEPE, BEPC ou Baccalauréat)."
            total={results.length}
          />
        </TabsContent>
      </Tabs>

      <Dialog open={requestDialogOpen} onOpenChange={setRequestDialogOpen}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingRequest ? 'Modifier la candidature' : 'Nouvelle candidature'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveRequest} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Prénom</Label>
              <Input required value={requestForm.firstName} onChange={(e) => setRequestForm({ ...requestForm, firstName: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Nom</Label>
              <Input required value={requestForm.lastName} onChange={(e) => setRequestForm({ ...requestForm, lastName: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Genre</Label>
              <Select value={requestForm.gender} onValueChange={(v) => setRequestForm({ ...requestForm, gender: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="M">Garçon</SelectItem>
                  <SelectItem value="F">Fille</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Date de naissance</Label>
              <Input type="date" value={requestForm.birthDate} onChange={(e) => setRequestForm({ ...requestForm, birthDate: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Téléphone</Label>
              <Input value={requestForm.phone} onChange={(e) => setRequestForm({ ...requestForm, phone: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" required value={requestForm.email} onChange={(e) => setRequestForm({ ...requestForm, email: e.target.value })} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Responsable légal</Label>
              <Input value={requestForm.parentName} onChange={(e) => setRequestForm({ ...requestForm, parentName: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Niveau demandé</Label>
              <Input value={requestForm.levelRequested} onChange={(e) => setRequestForm({ ...requestForm, levelRequested: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Examen</Label>
              <Select value={requestForm.exam} onValueChange={(v) => setRequestForm({ ...requestForm, exam: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {EXAMS.map((e) => (
                    <SelectItem key={e} value={e}>{e}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Année</Label>
              <Select value={requestForm.year} onValueChange={(v) => setRequestForm({ ...requestForm, year: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {YEARS.map((y) => (
                    <SelectItem key={y} value={y}>{y}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Statut</Label>
              <Select value={requestForm.status} onValueChange={(v) => setRequestForm({ ...requestForm, status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.values(ADMISSION_STATUSES).map((s) => (
                    <SelectItem key={s} value={s}>{ADMISSION_STATUS_LABELS[s]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Notes</Label>
              <Textarea value={requestForm.notes} onChange={(e) => setRequestForm({ ...requestForm, notes: e.target.value })} rows={3} />
            </div>
            <DialogFooter className="sm:col-span-2">
              <Button type="button" variant="outline" onClick={() => setRequestDialogOpen(false)}>Annuler</Button>
              <Button type="submit" disabled={saving}>{saving ? 'Enregistrement...' : 'Enregistrer'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={resultDialogOpen} onOpenChange={setResultDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingResult ? 'Modifier le résultat' : 'Ajouter un résultat'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveResult} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Examen</Label>
              <Select value={resultForm.exam} onValueChange={(v) => setResultForm({ ...resultForm, exam: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {EXAMS.map((e) => (
                    <SelectItem key={e} value={e}>{e}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Année</Label>
              <Select value={resultForm.year} onValueChange={(v) => setResultForm({ ...resultForm, year: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {YEARS.map((y) => (
                    <SelectItem key={y} value={y}>{y}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Taux de réussite</Label>
              <Input required placeholder="Ex. 97 %" value={resultForm.rate} onChange={(e) => setResultForm({ ...resultForm, rate: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Mentions</Label>
              <Input placeholder="Ex. 62 % de mentions" value={resultForm.mentions} onChange={(e) => setResultForm({ ...resultForm, mentions: e.target.value })} />
            </div>
            <label className="flex items-center gap-2 rounded-xl border border-border p-3 sm:col-span-2">
              <Checkbox
                checked={Boolean(resultForm.published)}
                onCheckedChange={(v) => setResultForm({ ...resultForm, published: Boolean(v) })}
              />
              <span className="text-sm font-medium">Publier sur le site</span>
            </label>
            <DialogFooter className="sm:col-span-2">
              <Button type="button" variant="outline" onClick={() => setResultDialogOpen(false)}>Annuler</Button>
              <Button type="submit" disabled={saving}>{saving ? 'Enregistrement...' : 'Enregistrer'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        description={`Supprimer ${deleteTarget?.firstName ? `${deleteTarget.firstName} ${deleteTarget.lastName}` : `le résultat ${deleteTarget?.exam} ${deleteTarget?.year}`} ?`}
        onConfirm={tab === 'requests' ? handleDeleteRequest : handleDeleteResult}
        loading={deleting}
      />

      <Dialog open={Boolean(convertTarget)} onOpenChange={(open) => !open && setConvertTarget(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Convertir en élève</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="rounded-xl bg-muted/50 p-4 text-sm">
              <p className="font-semibold">{convertTarget?.firstName} {convertTarget?.lastName}</p>
              <p className="text-muted-foreground">
                {convertTarget?.levelRequested || 'Niveau non précisé'} · {convertTarget?.exam} {convertTarget?.year}
              </p>
            </div>
            <div className="space-y-2">
              <Label>Classe d'affectation</Label>
              <Select value={convertClassId} onValueChange={setConvertClassId}>
                <SelectTrigger><SelectValue placeholder="Classe" /></SelectTrigger>
                <SelectContent>
                  {classes.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <label className="flex items-center gap-2 rounded-xl border border-border p-3">
              <Checkbox
                checked={convertCreateLogin}
                onCheckedChange={(v) => setConvertCreateLogin(Boolean(v))}
              />
              <span className="text-sm font-medium">
                Créer un compte de connexion (mot de passe : 123456)
              </span>
            </label>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setConvertTarget(null)}>Annuler</Button>
              <Button type="button" onClick={handleConvert} disabled={converting || !convertClassId}>
                {converting ? 'Inscription...' : 'Inscrire comme élève'}
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      <DetailsDialog
        open={Boolean(detailTarget)}
        onOpenChange={(open) => !open && setDetailTarget(null)}
        title={`Détails — ${detailTarget?.firstName} ${detailTarget?.lastName}`}
        fields={[
          { label: 'Genre', value: detailTarget?.gender === 'M' ? 'Garçon' : 'Fille' },
          { label: 'Date de naissance', value: detailTarget?.birthDate },
          { label: 'Responsable légal', value: detailTarget?.parentName },
          { label: 'Niveau demandé', value: detailTarget?.levelRequested },
          { label: 'Examen', value: detailTarget?.exam },
          { label: 'Année', value: detailTarget?.year },
          { label: 'Statut', value: ADMISSION_STATUS_LABELS[detailTarget?.status] || detailTarget?.status },
          { label: 'Téléphone', value: detailTarget?.phone },
          { label: 'Email', value: detailTarget?.email },
          { label: 'Notes', value: detailTarget?.notes, full: true },
        ]}
      />

      <Dialog open={Boolean(convertedResult)} onOpenChange={(open) => !open && setConvertedResult(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Compte élève créé</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              {convertedResult?.name} peut maintenant se connecter avec les identifiants ci-dessous. Le
              mot de passe devra être changé à la première connexion.
            </p>
            <div className="rounded-xl border border-border p-4 text-sm">
              <p className="text-muted-foreground">Email</p>
              <p className="font-semibold">{convertTarget?.email}</p>
              <p className="mt-2 text-muted-foreground">Mot de passe temporaire</p>
              <p className="font-mono text-lg font-bold text-primary">{convertedResult?.password}</p>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" onClick={() => setConvertedResult(null)}>Compris</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}