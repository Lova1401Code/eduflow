import { useRef, useState } from 'react'
import { FileText, Upload, X } from 'lucide-react'
import { toast } from 'sonner'
import { absenceService, validateAttachment } from '@/services/absenceService'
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
  const [attachment, setAttachment] = useState(null)
  const [attachmentName, setAttachmentName] = useState('')
  const [saving, setSaving] = useState(false)
  const fileRef = useRef(null)

  const handleFile = (file) => {
    if (!file) return
    const check = validateAttachment(file)
    if (!check.valid) {
      toast.error(check.reason)
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      setAttachment(reader.result)
      setAttachmentName(file.name)
    }
    reader.onerror = () => toast.error('Impossible de lire le fichier')
    reader.readAsDataURL(file)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!absence) return
    setSaving(true)
    try {
      await absenceService.submitJustification(absence.id, {
        justification: reason,
        attachment,
        attachmentName,
      })
      toast.success('Justification envoyée, en attente de validation')
      setReason('')
      setAttachment(null)
      setAttachmentName('')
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

          <div className="space-y-2">
            <Label>Pièce jointe (certificat médical…)</Label>
            <input
              ref={fileRef}
              type="file"
              accept=".pdf,image/png,image/jpeg"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
            {attachment ? (
              <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm">
                <span className="flex min-w-0 items-center gap-2 text-emerald-700">
                  <FileText className="h-4 w-4 shrink-0" />
                  <span className="truncate">{attachmentName}</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setAttachment(null)
                    setAttachmentName('')
                    if (fileRef.current) fileRef.current.value = ''
                  }}
                  className="text-emerald-700 hover:text-emerald-900"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <Button
                type="button"
                variant="outline"
                className="w-full gap-2"
                onClick={() => fileRef.current?.click()}
              >
                <Upload className="h-4 w-4" /> Choisir un fichier
              </Button>
            )}
            <p className="text-xs text-muted-foreground">
              Formats : PDF, PNG ou JPG — 1 Mo maximum.
            </p>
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