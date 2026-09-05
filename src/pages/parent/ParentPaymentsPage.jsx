import { useEffect, useMemo, useState } from 'react'
import { Receipt, Wallet, AlertTriangle, CheckCircle2, Smartphone } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/hooks/useAuth'
import { portalService } from '@/services/portalService'
import { paymentService, getEffectiveStatus } from '@/services/paymentService'
import { academicConfigService } from '@/services/academicConfigService'
import { PageHeader } from '@/components/common/PageHeader'
import { StatCard } from '@/components/common/StatCard'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { ReceiptDialog } from '@/components/common/ReceiptDialog'
import { ChildSelector } from '@/components/parent/ChildSelector'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { formatShortDate } from '@/utils/format'
import { MOBILE_MONEY_OPERATOR_LABELS } from '@/utils/constants'

const METHOD_LABELS = {
  espèces: 'Espèces',
  mobile_money: 'Mobile Money',
  virement: 'Virement',
  chèque: 'Chèque',
}

const formatAmount = (value) =>
  new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(value || 0) + ' Ar'

export default function ParentPaymentsPage() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [children, setChildren] = useState([])
  const [selectedId, setSelectedId] = useState('')
  const [payments, setPayments] = useState([])
  const [balance, setBalance] = useState(null)
  const [config, setConfig] = useState(null)
  const [receiptTarget, setReceiptTarget] = useState(null)
  const [payTarget, setPayTarget] = useState(null)
  const [payForm, setPayForm] = useState({ operator: '', phone: '', transactionRef: '' })
  const [paying, setPaying] = useState(false)

  useEffect(() => {
    async function loadChildren() {
      const ids = user?.studentIds || []
      try {
        const [list, cfg] = await Promise.all([
          portalService.getChildren(ids),
          academicConfigService.getConfig(),
        ])
        setChildren(list)
        setConfig(cfg)
        setSelectedId(list[0]?.id || '')
        setLoading(false)
      } catch (e) {
        console.error('load error:', e)
        setLoading(false)
      }
    }
    loadChildren()
  }, [user])

  useEffect(() => {
    if (!selectedId) {
      setPayments([])
      setBalance(null)
      return
    }
    let cancelled = false
    Promise.all([
      paymentService.getByStudentId(selectedId),
      paymentService.getStudentBalance(selectedId),
    ]).then(([list, bal]) => {
      if (!cancelled) {
        setPayments(list)
        setBalance(bal)
      }
    }).catch(() => {})
    return () => {
      cancelled = true
    }
  }, [selectedId])

  const tuitionMap = useMemo(() => {
    const map = {}
    for (const [id, amount] of Object.entries(config?.tuition || {})) map[id] = amount
    return map
  }, [config])

  const openPay = (period, amount) => {
    setPayTarget({ ...period, amount })
    setPayForm({ operator: 'mtn', phone: '', transactionRef: '' })
  }

  const handlePay = async (e) => {
    e.preventDefault()
    if (!payTarget) return
    setPaying(true)
    try {
      await paymentService.initiatePayment({
        studentId: selectedId,
        classId: children.find((c) => c.id === selectedId)?.classId || '',
        periodId: payTarget.id,
        periodLabel: payTarget.label,
        amount: payTarget.amount,
        method: 'mobile_money',
        operator: payForm.operator,
        phone: payForm.phone,
        transactionRef: payForm.transactionRef,
        status: 'en_attente',
        note: 'Paiement en ligne (mobile money)',
      })
      toast.success('Paiement initié — en attente de validation par l’administration')
      setPayTarget(null)
      const [list, bal] = await Promise.all([
        paymentService.getByStudentId(selectedId),
        paymentService.getStudentBalance(selectedId),
      ])
      setPayments(list)
      setBalance(bal)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setPaying(false)
    }
  }

  if (loading) return <LoadingSpinner />

  const studentName = children.find((c) => c.id === selectedId)
    ? `${children.find((c) => c.id === selectedId).firstName} ${children.find((c) => c.id === selectedId).lastName}`
    : ''

  return (
    <div>
      <PageHeader
        title="Écolage"
        description="Suivez les frais de scolarité de vos enfants"
        actions={
          <ChildSelector students={children} value={selectedId} onChange={setSelectedId} />
        }
      />

      {!selectedId ? (
        <p className="text-sm text-muted-foreground">Aucun enfant lié au compte.</p>
      ) : (
        <>
          {balance && (
            <div className="mb-6 grid gap-4 sm:grid-cols-3">
              <StatCard title="Dû (périodes écoulées)" value={formatAmount(balance.expected)} icon={Wallet} />
              <StatCard title="Encaissé" value={formatAmount(balance.paid)} icon={CheckCircle2} />
              <StatCard
                title="Reste dû"
                value={formatAmount(balance.balance)}
                icon={balance.balance > 0 ? AlertTriangle : CheckCircle2}
              />
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Échéances par période</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {(config?.periods || []).map((period) => {
                  const amount = Number(tuitionMap[period.id]) || 0
                  const paid = payments
                    .filter((p) => p.periodId === period.id && p.status === 'payé')
                    .reduce((sum, p) => sum + Number(p.amount || 0), 0)
                  const pending = payments
                    .filter((p) => p.periodId === period.id && p.status === 'en_attente')
                    .reduce((sum, p) => sum + Number(p.amount || 0), 0)
                  const overdue = payments.some(
                    (p) => p.periodId === period.id && getEffectiveStatus(p) === 'en retard'
                  )
                  return (
                    <div
                      key={period.id}
                      className="flex items-center justify-between rounded-xl border border-border px-4 py-3 text-sm"
                    >
                      <div>
                        <p className="font-medium">{period.label}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatShortDate(period.start)} — {formatShortDate(period.end)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold tabular-nums">{formatAmount(amount)}</p>
                        <p className="text-xs text-muted-foreground">
                          Payé : {formatAmount(paid)}{pending > 0 ? ` · En attente : ${formatAmount(pending)}` : ''}
                        </p>
                        {overdue && <Badge variant="danger">En retard</Badge>}
                        {pending === 0 && paid < amount && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="mt-1 gap-1"
                            onClick={() => openPay(period, amount - paid)}
                          >
                            <Smartphone className="h-3.5 w-3.5" /> Payer
                          </Button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Paiements ({studentName})</CardTitle>
              </CardHeader>
              <CardContent>
                {payments.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Aucun paiement enregistré.</p>
                ) : (
                  <ul className="space-y-3">
                    {payments.map((p) => {
                      const status = getEffectiveStatus(p)
                      return (
                        <li
                          key={p.id}
                          className="flex items-center justify-between gap-2 rounded-xl border border-border px-4 py-3 text-sm"
                        >
                          <div className="min-w-0">
                            <p className="font-mono text-xs text-muted-foreground">{p.reference}</p>
                            <p className="font-medium">
                              {p.periodLabel} · {METHOD_LABELS[p.method] || p.method}
                            </p>
                            <p className="text-xs text-muted-foreground">{formatShortDate(p.date)}</p>
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            <span className="font-semibold tabular-nums">{formatAmount(p.amount)}</span>
                            <Badge variant={status === 'payé' ? 'success' : status === 'en retard' ? 'danger' : 'warning'}>
                              {status === 'payé' ? 'Payé' : status === 'en retard' ? 'En retard' : 'En attente'}
                            </Badge>
                            <Button size="icon" variant="ghost" title="Reçu" onClick={() => setReceiptTarget(p)}>
                              <Receipt className="h-4 w-4" />
                            </Button>
                          </div>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}

      <ReceiptDialog
        open={Boolean(receiptTarget)}
        onOpenChange={(o) => !o && setReceiptTarget(null)}
        payment={receiptTarget}
        schoolName={config?.schoolName || ''}
        studentName={studentName}
      />

      <Dialog open={Boolean(payTarget)} onOpenChange={(o) => !o && setPayTarget(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Smartphone className="h-5 w-5 text-primary" /> Payer {payTarget?.label}
            </DialogTitle>
            <DialogDescription>
              Payez {formatAmount(payTarget?.amount)} par Mobile Money. Le paiement sera
              confirmé par l&apos;administration après validation de la transaction.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handlePay} className="space-y-4">
            <div className="space-y-2">
              <Label>Opérateur</Label>
              <Select value={payForm.operator} onValueChange={(v) => setPayForm({ ...payForm, operator: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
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
                required
                value={payForm.phone}
                onChange={(e) => setPayForm({ ...payForm, phone: e.target.value })}
                placeholder="+261 34 ..."
              />
            </div>
            <div className="space-y-2">
              <Label>Référence de transaction (reçue par SMS)</Label>
              <Input
                required
                value={payForm.transactionRef}
                onChange={(e) => setPayForm({ ...payForm, transactionRef: e.target.value })}
                placeholder="ex : MM8F3K2J9Q"
              />
              <p className="text-xs text-muted-foreground">
                Format : 8 à 16 caractères alphanumériques.
              </p>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setPayTarget(null)}>Annuler</Button>
              <Button type="submit" disabled={paying}>{paying ? 'Validation...' : 'Confirmer le paiement'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
