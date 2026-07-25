import { Download } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function BulletinActions({ disabled }) {
  return (
    <div className="print:hidden">
      <Button
        type="button"
        disabled={disabled}
        onClick={() => window.print()}
        className="gap-2"
      >
        <Download className="h-4 w-4" />
        Télécharger / Imprimer le PDF
      </Button>
    </div>
  )
}
