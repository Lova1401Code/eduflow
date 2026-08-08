import { Printer } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { toast } from 'sonner'
import { formatShortDate } from '@/utils/format'
import { MOBILE_MONEY_OPERATOR_LABELS } from '@/utils/constants'
import { printDocument } from '@/utils/print'

const METHOD_LABELS = {
  espèces: 'Espèces',
  mobile_money: 'Mobile Money',
  virement: 'Virement',
  chèque: 'Chèque',
}

function buildReceiptHtml({ payment, schoolName, studentName }) {
  const transactionLine = payment.transactionRef
    ? `<div class="row"><span>Transaction</span><span class="mono">${MOBILE_MONEY_OPERATOR_LABELS[payment.operator] || payment.operator || 'Mobile Money'} · ${payment.transactionRef}</span></div>`
    : ''
  const reconciledLine = payment.reconciled
    ? `<div class="row"><span>Réconciliation</span><span style="color:#059669">Confirmé${payment.reconciledAt ? ` · ${new Date(payment.reconciledAt).toLocaleString('fr-FR')}` : ''}</span></div>`
    : ''
  const note = payment.note
    ? `<p class="footer-note">${payment.note}</p>`
    : ''

  return `
    <div class="print-header">
      <p class="republic">République de Madagascar</p>
      <p class="school">${schoolName}</p>
      <p class="doc-type">Reçu d'écolage</p>
    </div>
    <table>
      <tr><th>Référence</th><td class="mono">${payment.reference}</td></tr>
      <tr><th>Élève</th><td>${studentName}</td></tr>
      <tr><th>Période</th><td>${payment.periodLabel || '—'}</td></tr>
      <tr><th>Méthode</th><td>${METHOD_LABELS[payment.method] || payment.method}</td></tr>
      ${transactionLine}
      <tr><th>Date</th><td>${formatShortDate(payment.date)}</td></tr>
      <tr class="total-row"><th>Montant</th><td class="amount">${Number(payment.amount || 0).toLocaleString('fr-FR')} Ar</td></tr>
      <tr><th>Statut</th><td>${payment.status === 'payé' ? 'Payé' : 'En attente'}</td></tr>
      ${reconciledLine}
    </table>
    <div class="signatures">
      <div class="signature"><div class="signature-line">Signature caissier</div></div>
      <div class="signature"><div class="signature-line">Signature parent</div></div>
    </div>
    ${note}`
}

export function ReceiptDialog({ open, onOpenChange, payment, schoolName, studentName }) {
  if (!payment) return null

  const transactionLabel = payment.transactionRef
    ? `${MOBILE_MONEY_OPERATOR_LABELS[payment.operator] || payment.operator || 'Mobile Money'} · ${payment.transactionRef}`
    : null

  const handlePrint = () => {
    const printed = printDocument(
      `Reçu ${payment.reference}`,
      buildReceiptHtml({ payment, schoolName, studentName })
    )
    if (!printed) toast.error('Fenêtre d’impression bloquée par le navigateur')
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md print:hidden">
        <DialogHeader>
          <DialogTitle>Reçu de paiement</DialogTitle>
        </DialogHeader>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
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
            {transactionLabel && (
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Transaction</dt>
                <dd className="font-mono font-medium">{transactionLabel}</dd>
              </div>
            )}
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
              <dd>{payment.status === 'payé' ? 'Payé' : 'En attente'}</dd>
            </div>
            {payment.reconciled && (
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Réconciliation</dt>
                <dd className="text-emerald-600">
                  Confirmé{payment.reconciledAt ? ` · ${new Date(payment.reconciledAt).toLocaleString('fr-FR')}` : ''}
                </dd>
              </div>
            )}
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

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Fermer
          </Button>
          <Button type="button" className="gap-2" onClick={handlePrint}>
            <Printer className="h-4 w-4" /> Imprimer / Enregistrer en PDF
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}