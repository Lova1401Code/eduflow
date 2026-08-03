import { useState } from 'react'
import { toast } from 'sonner'
import { absenceService } from '@/services/absenceService'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { formatShortDate } from '@/utils/format'

export function JustifyAbsenceDialog({ absence, onOpenChange, onDone }) {
  const [reason, setReason] = useState('')
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!absence) return
    setSaving(true)
    try {
      await absenceService.submitJustification(absence.id, { justification: reason })
      toast.success('Justification envoyée, en attente de validation')
      setReason('')
      onOpenChange(false)
      onDone?.()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={Boolean(absence)} onOpenChange={(open) => !open && onOpenChange(false)}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Justifier une absence</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {absence && (
            <div className="rounded-xl bg-muted/50 p-3 text-sm">
              <p className="font-medium">
                {formatShortDate(absence.date)}
                {absence.subjectName ? ` · ${absence.subjectName}` : ''}
              </p>
              {absence.startTime && (
                <p className="text-xs text-muted-foreground">
                  {absence.startTime} – {absence.endTime}
                </p>
              )}
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="justification-reason">Motif de justification</Label>
            <Textarea
              id="justification-reason"
              required
              placeholder="Ex. : certificat médical, motif familial..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Annuler
            </Button>
            <Button type="submit" disabled={saving || !reason.trim()}>
              {saving ? 'Envoi...' : 'Envoyer la justification'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
