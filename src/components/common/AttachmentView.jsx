import { Eye, FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'

/**
 * Aperçu d'une pièce jointe de justification. Affiche l'image en ligne pour
 * les PNG/JPG, ou un bouton d'ouverture pour les PDF. Retourne null si aucune
 * pièce jointe.
 */
export function AttachmentView({ attachment, name }) {
  if (!attachment) return null

  const isImage = /^data:image\//.test(attachment)

  if (isImage) {
    return (
      <div className="space-y-1">
        {name && <p className="text-xs text-muted-foreground">{name}</p>}
        <img
          src={attachment}
          alt={name || 'Pièce jointe'}
          className="max-h-56 rounded-lg border border-border object-contain"
        />
      </div>
    )
  }

  return (
    <div className="flex items-center gap-2">
      <FileText className="h-4 w-4 text-primary" />
      <span className="truncate text-sm">{name || 'Pièce jointe (PDF)'}</span>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="gap-1"
        onClick={() => window.open(attachment, '_blank', 'noopener')}
      >
        <Eye className="h-4 w-4" /> Ouvrir
      </Button>
    </div>
  )
}