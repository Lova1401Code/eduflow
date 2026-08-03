import { Printer } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { formatShortDate } from '@/utils/format'

const METHOD_LABELS = {
  espèces: 'Espèces',
  mobile_money: 'Mobile Money',
  virement: 'Virement',
  chèque: 'Chèque',
}

export function ReceiptDialog({ open, onOpenChange, payment, schoolName, studentName }) {
  if (!payment) return null

  const statusLabel = payment.status === 'payé' ? 'Payé' : 'En attente'

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader className="print:hidden">
          <DialogTitle>Reçu de paiement</DialogTitle>
        </DialogHeader>

        <div className="receipt-print rounded-xl border border-slate-200 bg-white p-6">
          <div className="mb-4 border-b border-slate-200 pb-4 text-center">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              République de Madagascar
            </p>
            <h3 className="mt-1 text-lg font-bold text-slate-900">{schoolName}</h3>
            <p className="text-sm text-slate-600">Reçu d&apos;écolage</p>
          </div>

          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Référence</dt>
              <dd className="font-mono font-medium">{payment.reference}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Élève</dt>
              <dd className="font-medium">{studentName}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Période</dt>
              <dd>{payment.periodLabel || '—'}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Méthode</dt>
              <dd>{METHOD_LABELS[payment.method] || payment.method}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Date</dt>
              <dd>{formatShortDate(payment.date)}</dd>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2">
              <dt className="font-semibold">Montant</dt>
              <dd className="font-bold tabular-nums">
                {Number(payment.amount || 0).toLocaleString('fr-FR')} Ar
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Statut</dt>
              <dd>{statusLabel}</dd>
            </div>
          </dl>

          {payment.note && (
            <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-muted-foreground">
              {payment.note}
            </p>
          )}

          <div className="mt-8 flex justify-between text-xs text-muted-foreground">
            <span>Signature caissier</span>
            <span>Signature parent</span>
          </div>
        </div>

        <div className="flex justify-end gap-2 print:hidden">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Fermer
          </Button>
          <Button type="button" className="gap-2" onClick={() => window.print()}>
            <Printer className="h-4 w-4" /> Imprimer
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
