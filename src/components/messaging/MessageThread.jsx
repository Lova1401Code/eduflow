import { Trash2 } from 'lucide-react'
import { cn } from '@/utils/cn'
import { Button } from '@/components/ui/button'

export function MessageThread({ messages = [], currentUserId, onDelete }) {
  if (!messages.length) {
    return (
      <div className="flex flex-1 items-center justify-center p-6 text-sm text-muted-foreground">
        Aucun message dans cette discussion.
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-4">
      {messages.map((msg) => {
        const mine = msg.senderId === currentUserId
        return (
          <div
            key={msg.id}
            className={cn('group flex items-end gap-1', mine ? 'justify-end' : 'justify-start')}
          >
            {mine && onDelete && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7 shrink-0 text-muted-foreground opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100"
                aria-label="Supprimer le message"
                onClick={() => onDelete(msg)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            )}
            <div
              className={cn(
                'max-w-[80%] rounded-2xl px-3.5 py-2 text-sm shadow-sm',
                mine
                  ? 'rounded-br-md bg-slate-900 text-white'
                  : 'rounded-bl-md bg-slate-100 text-slate-900'
              )}
            >
              <p className="whitespace-pre-wrap">{msg.body}</p>
              <p
                className={cn(
                  'mt-1 text-[10px]',
                  mine ? 'text-slate-300' : 'text-muted-foreground'
                )}
              >
                {new Date(msg.createdAt).toLocaleString('fr-FR', {
                  day: '2-digit',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
          </div>
        )
      })}
    </div>
  )
}
