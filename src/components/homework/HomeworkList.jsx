import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { formatShortDate } from '@/utils/format'
import { Download, Megaphone, Paperclip } from 'lucide-react'

const NEW_MS = 7 * 24 * 60 * 60 * 1000

function isNew(createdAt) {
  if (!createdAt) return false
  return Date.now() - new Date(createdAt).getTime() < NEW_MS
}

export function HomeworkList({
  items = [],
  classNames = {},
  subjectNames = {},
  emptyMessage = 'Aucun devoir pour le moment.',
}) {
  if (!items.length) {
    return <p className="text-sm text-muted-foreground">{emptyMessage}</p>
  }

  return (
    <div className="space-y-3">
      {items.map((hw) => (
        <Card key={hw.id} className="border-0 shadow-sm">
          <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0 flex-1">
              <div className="mb-1.5 flex flex-wrap items-center gap-2">
                <h3 className="font-semibold text-slate-900">{hw.title}</h3>
                {isNew(hw.createdAt) && <Badge variant="default">Nouveau</Badge>}
                {hw.hasFile ? (
                  <Badge variant="secondary" className="gap-1">
                    <Paperclip className="h-3 w-3" />
                    Fichier
                  </Badge>
                ) : (
                  <Badge variant="warning" className="gap-1">
                    <Megaphone className="h-3 w-3" />
                    Signal
                  </Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground">{hw.description}</p>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                {classNames[hw.classId] && <span>Classe : {classNames[hw.classId]}</span>}
                {hw.subjectId && subjectNames[hw.subjectId] && (
                  <span>Matière : {subjectNames[hw.subjectId]}</span>
                )}
                <span>À rendre le {formatShortDate(hw.dueDate)}</span>
                {hw.createdAt && (
                  <span>Publié le {formatShortDate(hw.createdAt.slice(0, 10))}</span>
                )}
              </div>
            </div>

            {hw.hasFile && hw.fileDataUrl && (
              <Button asChild variant="outline" size="sm" className="shrink-0 gap-1.5">
                <a href={hw.fileDataUrl} download={hw.fileName || 'devoir'}>
                  <Download className="h-3.5 w-3.5" />
                  Télécharger
                </a>
              </Button>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
