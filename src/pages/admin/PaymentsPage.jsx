import { useCallback, useEffect, useMemo, useState } from 'react'
import { CreditCard, Eye, Pencil, Plus, Receipt, Trash2, Wallet, AlertTriangle, RefreshCw, BellRing } from 'lucide-react'
import { toast } from 'sonner'
import { paymentService, getEffectiveStatus } from '@/services/paymentService'
import { studentService } from '@/services/studentService'
import { classService } from '@/services/classService'
import { academicConfigService } from '@/services/academicConfigService'
import { PageHeader } from '@/components/common/PageHeader'
import { DataTable } from '@/components/common/DataTable'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { DetailsDialog } from '@/components/common/DetailsDialog'
import { ReceiptDialog } from '@/components/common/ReceiptDialog'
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
import { MOBILE_MONEY_OPERATOR_LABELS } from '@/utils/constants'

const METHODS = ['espèces', 'mobile_money', 'virement', 'chèque']
const METHOD_LABELS = {
  espèces: 'Espèces',
  mobile_money: 'Mobile Money',
  virement: 'Virement',
  chèque: 'Chèque',
}

const TYPE_LABELS = {
  ecolage: 'Écolage',
  inscription: 'Inscription',
  dossier: 'Dossier',
}

const emptyForm = {
  studentId: '',
  classId: '',
  periodId: '',
  periodLabel: '',
  amount: '',
  method: 'espèces',
  status: 'payé',
  date: new Date().toISOString().slice(0, 10),
  operator: '',
  phone: '',
  transactionRef: '',
  note: '',
}

export default function PaymentsPage() {
  const [payments, setPayments] = useState([])
  const [students, setStudents] = useState([])
  const [classes, setClasses] = useState([])
  const [periods, setPeriods] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [classFilter, setClassFilter] = useState('all')
  const [periodFilter, setPeriodFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [detailTarget, setDetailTarget] = useState(null)
  const [receiptTarget, setReceiptTarget] = useState(null)
  const [stats, setStats] = useState(null)
  const [schoolName, setSchoolName] = useState('')
  const [tuition, setTuition] = useState({})
  const [balance, setBalance] = useState(null)
  const [generating, setGenerating] = useState(false)
  const [pendingCount, setPendingCount] = useState(0)
  const [reconciling, setReconciling] = useState(false)
  const [reminding, setReminding] = useState(false)

  const debouncedSearch = useDebounce(search)

  const load = useCallback(async () => {
    try {
      setLoading(true)
      const [p, s, c, config, pending] = await Promise.all([
        paymentService.getAll(),
        studentService.getAll(),
        classService.getAll(),
        academicConfigService.getConfig(),
        paymentService.getPendingReconciliation(),
      ])
      setPayments(p)
      setStudents(s)
      setClasses(c)
      setPeriods(config.periods || [])
      setTuition(config.tuition || {})
      setSchoolName(config.schoolName || '')
      setPendingCount(pending.length)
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

  const filtered = useMemo(() => {
    const q = debouncedSearch.toLowerCase()
    return payments.filter((p) => {
      const name = (studentMap[p.studentId] || '').toLowerCase()
      const matchSearch = !q || name.includes(q) || (p.reference || '').toLowerCase().includes(q)
      const matchClass = classFilter === 'all' || p.classId === classFilter
      const matchPeriod = periodFilter === 'all' || p.periodId === periodFilter
      const matchStatus = statusFilter === 'all' || getEffectiveStatus(p) === statusFilter
      return matchSearch && matchClass && matchPeriod && matchStatus
    })
  }, [payments, debouncedSearch, classFilter, periodFilter, statusFilter, studentMap])

  const { page, setPage, totalPages, paginatedItems, total } = usePagination(filtered)

  useEffect(() => {
    setPage(1)
  }, [debouncedSearch, classFilter, periodFilter, statusFilter, setPage])

  useEffect(() => {
    paymentService.getStats({}).then(setStats)
  }, [payments])

  const openCreate = () => {
    setEditing(null)
    setForm({ ...emptyForm, periodId: periods[0]?.id || '', periodLabel: periods[0]?.label || '' })
    setDialogOpen(true)
  }

  const openEdit = (item) => {
    setEditing(item)
    setForm({
      studentId: item.studentId,
      classId: item.classId,
      periodId: item.periodId,
      periodLabel: item.periodLabel,
      amount: item.amount,
      method: item.method,
      status: item.status,
      date: item.date,
      operator: item.operator || '',
      phone: item.phone || '',
      transactionRef: item.transactionRef || '',
      note: item.note || '',
    })
    setDialogOpen(true)
  }

  const openDetails = async (item) => {
    setDetailTarget(item)
    setBalance(null)
    try {
      const b = await paymentService.getStudentBalance(item.studentId)
      setBalance(b)
    } catch {
      setBalance(null)
    }
  }

  const handleStudentChange = (studentId) => {
    const student = students.find((s) => s.id === studentId)
    setForm((f) => ({
      ...f,
      studentId,
      classId: student?.classId || '',
    }))
  }

  const handlePeriodChange = (periodId) => {
    const period = periods.find((p) => p.id === periodId)
    const expected = tuition[periodId]
    setForm((f) => ({
      ...f,
      periodId,
      periodLabel: period?.label || '',
      amount: f.amount === '' ? (expected != null ? String(expected) : '') : f.amount,
    }))
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = {
        ...form,
        amount: Number(form.amount),
      }
      if (editing) {
        await paymentService.update(editing.id, payload)
        toast.success('Paiement modifié')
      } else {
        await paymentService.create(payload)
        toast.success('Paiement écolage enregistré')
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
      await paymentService.remove(deleteTarget.id)
      toast.success('Paiement supprimé')
      setDeleteTarget(null)
      await load()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setDeleting(false)
    }
  }

  const handleGenerate = async () => {
    if (!detailTarget) return
    setGenerating(true)
    try {
      const created = await paymentService.createExpectedPayments({
        studentId: detailTarget.studentId,
        classId: detailTarget.classId,
      })
      toast.success(
        created.length
          ? `${created.length} échéance(s) attendue(s) créée(s)`
          : 'Aucune nouvelle échéance à créer'
      )
      await load()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setGenerating(false)
    }
  }

  const handleReconcile = async () => {
    setReconciling(true)
    try {
      const result = await paymentService.reconcileAll()
      toast.success(
        result.reconciled
          ? `${result.reconciled} paiement(s) réconcilié(s)`
          : 'Aucun paiement à réconcilier'
      )
      await load()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setReconciling(false)
    }
  }

  const handleRemind = async () => {
    setReminding(true)
    try {
      const result = await paymentService.sendOverdueReminders()
      toast.success(
        result.messages
          ? `${result.messages} relance(s) envoyée(s)`
          : 'Aucune échéance en retard'
      )
    } catch (err) {
      toast.error(err.message)
    } finally {
      setReminding(false)
    }
  }

  const formatAmount = (value) =>
    new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(value) + ' Ar'

  const columns = [
    {
      key: 'reference',
      header: 'Référence',
      render: (row) => <span className="font-mono text-xs">{row.reference}</span>,
    },
    {
      key: 'student',
      header: 'Élève',
      render: (row) => <span className="font-medium">{studentMap[row.studentId] || '—'}</span>,
    },
    { key: 'class', header: 'Classe', render: (row) => classMap[row.classId] || '—' },
    { key: 'periodLabel', header: 'Période' },
    {
      key: 'type',
      header: 'Nature',
      render: (row) => <Badge variant="outline">{TYPE_LABELS[row.type || 'ecolage']}</Badge>,
    },
    {
      key: 'amount',
      header: 'Montant',
      render: (row) => <span className="font-semibold">{formatAmount(row.amount)}</span>,
    },
    { key: 'method', header: 'Méthode', render: (row) => METHOD_LABELS[row.method] || row.method },
    {
      key: 'status',
      header: 'Statut',
      render: (row) => {
        const status = getEffectiveStatus(row)
        return (
          <Badge variant={status === 'payé' ? 'success' : status === 'en retard' ? 'danger' : 'warning'}>
            {status === 'payé' ? 'Payé' : status === 'en retard' ? 'En retard' : 'En attente'}
          </Badge>
        )
      },
    },
    { key: 'date', header: 'Date', render: (row) => formatShortDate(row.date) },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex gap-1">
          <Button size="icon" variant="ghost" onClick={() => setReceiptTarget(row)} title="Reçu"><Receipt className="h-4 w-4" /></Button>
          <Button size="icon" variant="ghost" onClick={() => openDetails(row)}><Eye className="h-4 w-4" /></Button>
          <Button size="icon" variant="ghost" onClick={() => openEdit(row)}><Pencil className="h-4 w-4" /></Button>
          <Button size="icon" variant="ghost" onClick={() => setDeleteTarget(row)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
        </div>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Écolage"
        description="Encaissements des frais de scolarité par semestre"
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={handleRemind} disabled={reminding}>
              <BellRing className="h-4 w-4" />
              {reminding ? 'Envoi...' : 'Relances auto'}
            </Button>
            <Button variant="outline" onClick={handleReconcile} disabled={reconciling}>
              <RefreshCw className="h-4 w-4" />
              {reconciling ? 'Réconciliation...' : `Réconcilier (${pendingCount})`}
            </Button>
            <Button onClick={openCreate}><Plus className="h-4 w-4" /> Ajouter un paiement</Button>
          </div>
        }
      />

      {stats && (
        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Total encaissé" value={formatAmount(stats.totalCollected)} icon={Wallet} />
          <StatCard title="En attente" value={formatAmount(stats.totalPending)} icon={AlertTriangle} />
          <StatCard title="Paiements payés" value={stats.paidCount} icon={CreditCard} />
          <StatCard title="Paiements en attente" value={stats.pendingCount} icon={AlertTriangle} />
        </div>
      )}

      <DataTable
        columns={columns}
        data={paginatedItems}
        loading={loading}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Élève ou référence..."
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        total={total}
        filters={
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            <Select value={classFilter} onValueChange={setClassFilter}>
              <SelectTrigger className="w-full sm:w-[140px]"><SelectValue placeholder="Classe" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes classes</SelectItem>
                {classes.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={periodFilter} onValueChange={setPeriodFilter}>
              <SelectTrigger className="w-full sm:w-[160px]"><SelectValue placeholder="Période" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes périodes</SelectItem>
                {periods.map((p) => <SelectItem key={p.id} value={p.id}>{p.label}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[140px]"><SelectValue placeholder="Statut" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous statuts</SelectItem>
                <SelectItem value="payé">Payé</SelectItem>
                <SelectItem value="en_attente">En attente</SelectItem>
                <SelectItem value="en retard">En retard</SelectItem>
              </SelectContent>
            </Select>
          </div>
        }
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{editing ? 'Modifier le paiement' : 'Ajouter un paiement écolage'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label>Élève</Label>
              <Select value={form.studentId} onValueChange={handleStudentChange}>
                <SelectTrigger><SelectValue placeholder="Élève" /></SelectTrigger>
                <SelectContent>
                  {students.map((s) => (
                    <SelectItem key={s.id} value={s.id}>{s.firstName} {s.lastName}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Période (semestre)</Label>
              <Select value={form.periodId} onValueChange={handlePeriodChange}>
                <SelectTrigger><SelectValue placeholder="Période" /></SelectTrigger>
                <SelectContent>
                  {periods.map((p) => (
                    <SelectItem key={p.id} value={p.id}>{p.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Montant (Ar)</Label>
              <Input type="number" min="0" required value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
              {form.periodId && tuition[form.periodId] && (
                <p className="text-xs text-muted-foreground">
                  Échéance attendue : {formatAmount(tuition[form.periodId])}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label>Méthode de paiement</Label>
              <Select value={form.method} onValueChange={(v) => setForm({ ...form, method: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {METHODS.map((m) => (
                    <SelectItem key={m} value={m}>{METHOD_LABELS[m]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {form.method === 'mobile_money' && (
              <>
                <div className="space-y-2">
                  <Label>Opérateur Mobile Money</Label>
                  <Select value={form.operator} onValueChange={(v) => setForm({ ...form, operator: v })}>
                    <SelectTrigger><SelectValue placeholder="Opérateur" /></SelectTrigger>
                    <SelectContent>
                      {Object.entries(MOBILE_MONEY_OPERATOR_LABELS).map(([id, label]) => (
                        <SelectItem key={id} value={id}>{label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Numéro de téléphone</Label>
                  <Input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+261 34 ..."
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label>Référence de transaction</Label>
                  <Input
                    value={form.transactionRef}
                    onChange={(e) => setForm({ ...form, transactionRef: e.target.value })}
                    placeholder="8 à 16 caractères alphanumériques"
                  />
                </div>
              </>
            )}
            <div className="space-y-2">
              <Label>Statut</Label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="payé">Payé</SelectItem>
                  <SelectItem value="en_attente">En attente</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Date</Label>
              <Input type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Note</Label>
              <Textarea value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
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
        description="Supprimer ce paiement ?"
        onConfirm={handleDelete}
        loading={deleting}
      />

      <DetailsDialog
        open={Boolean(detailTarget)}
        onOpenChange={(o) => !o && setDetailTarget(null)}
        title={`Détails — ${detailTarget?.reference || ''}`}
        fields={[
          { label: 'Référence', value: detailTarget?.reference },
          { label: 'Élève', value: detailTarget ? studentMap[detailTarget.studentId] : '' },
          { label: 'Classe', value: detailTarget ? classMap[detailTarget.classId] : '' },
          { label: 'Période', value: detailTarget?.periodLabel },
          {
            label: 'Nature',
            value: detailTarget ? TYPE_LABELS[detailTarget.type || 'ecolage'] : '',
          },
          { label: 'Montant', value: detailTarget ? formatAmount(detailTarget.amount) : '' },
          { label: 'Méthode', value: detailTarget ? METHOD_LABELS[detailTarget.method] || detailTarget.method : '' },
          {
            label: 'Transaction',
            value: detailTarget?.transactionRef
              ? `${MOBILE_MONEY_OPERATOR_LABELS[detailTarget.operator] || detailTarget.operator} — ${detailTarget.transactionRef}${detailTarget.phone ? ` (${detailTarget.phone})` : ''}`
              : '—',
          },
          {
            label: 'Réconcilié',
            value: detailTarget?.reconciled
              ? `Oui${detailTarget.reconciledAt ? ` · ${new Date(detailTarget.reconciledAt).toLocaleString('fr-FR')}` : ''}`
              : 'Non',
          },
          {
            label: 'Statut',
            value: detailTarget ? (detailTarget.status === 'payé' ? 'Payé' : 'En attente') : '',
          },
          { label: 'Date', value: detailTarget ? formatShortDate(detailTarget.date) : '' },
          { label: 'Note', value: detailTarget?.note, full: true },
        ]}
        footer={
          detailTarget ? (
            <div className="space-y-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleGenerate}
                disabled={generating}
              >
                <Plus className="mr-1 h-4 w-4" />
                {generating ? 'Génération...' : 'Générer les échéances attendues'}
              </Button>
              {balance && detailTarget && (
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm">
                  <p className="mb-1 font-semibold">Solde — {studentMap[detailTarget.studentId]}</p>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Dû (frais + périodes écoulées)</span>
                    <span>{formatAmount(balance.expected)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Encaissé</span>
                    <span className="text-emerald-600">{formatAmount(balance.paid)}</span>
                  </div>
                  <div className="mt-1 flex justify-between border-t border-slate-200 pt-1 font-semibold">
                    <span>{balance.balance > 0 ? 'Reste dû' : 'Solde'}</span>
                    <span className={balance.balance > 0 ? 'text-destructive' : 'text-emerald-600'}>
                      {formatAmount(balance.balance)}
                    </span>
                  </div>
                </div>
              )}
            </div>
          ) : null
        }
      />

      <ReceiptDialog
        open={Boolean(receiptTarget)}
        onOpenChange={(o) => !o && setReceiptTarget(null)}
        payment={receiptTarget}
        schoolName={schoolName}
        studentName={receiptTarget ? studentMap[receiptTarget.studentId] : ''}
      />
    </div>
  )
}
