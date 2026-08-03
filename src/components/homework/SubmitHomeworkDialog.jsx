import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { Paperclip, X } from 'lucide-react'
import { homeworkService } from '@/services/homeworkService'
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

export function SubmitHomeworkDialog({ homework, studentId, onOpenChange, onDone }) {
  const [note, setNote] = useState('')
  const [file, setFile] = useState(null)
  const [saving, setSaving] = useState(false)
  const fileInputRef = useRef(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!homework || !studentId) return
    setSaving(true)
    try {
      await homeworkService.submitHomework(homework.id, studentId, { note, file })
      toast.success('Devoir rendu')
      setNote('')
      setFile(null)
      onOpenChange(false)
      onDone?.()
    } catch (err) {
      toast.error(err.message || 'Erreur lors de la remise')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={Boolean(homework)} onOpenChange={(open) => !open && onOpenChange(false)}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Rendre le devoir</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {homework && (
            <div className="rounded-xl bg-muted/50 p-3 text-sm">
              <p className="font-medium">{homework.title}</p>
              <p className="text-xs text-muted-foreground">
                À rendre pour le {formatShortDate(homework.dueDate)}
              </p>
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="submit-note">Commentaire (facultatif)</Label>
            <Textarea
              id="submit-note"
              placeholder="Précision sur le travail rendu..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Fichier (facultatif)</Label>
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
            {file ? (
              <div className="flex items-center justify-between rounded-xl border border-border px-3 py-2 text-sm">
                <span className="flex min-w-0 items-center gap-2">
                  <Paperclip className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span className="truncate">{file.name}</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setFile(null)
                    if (fileInputRef.current) fileInputRef.current.value = ''
                  }}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <Button
                type="button"
                variant="outline"
                className="w-full gap-2"
                onClick={() => fileInputRef.current?.click()}
              >
                <Paperclip className="h-4 w-4" />
                Joindre un fichier
              </Button>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Annuler
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Envoi...' : 'Rendre le devoir'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
