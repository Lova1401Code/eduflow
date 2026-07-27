import { Trash2 } from 'lucide-react'
import { cn } from '@/utils/cn'
import { formatShortDate } from '@/utils/format'
import { ROLE_LABELS } from '@/utils/constants'
import { Button } from '@/components/ui/button'

export function ConversationList({
  conversations = [],
  selectedId,
  onSelect,
  onDelete,
  currentUserId,
}) {
  if (!conversations.length) {
    return (
      <p className="p-4 text-sm text-muted-foreground">Aucune conversation.</p>
    )
  }

  return (
    <ul className="divide-y divide-border">
      {conversations.map((conv) => {
        const selected = conv.id === selectedId
        const other = conv.otherParticipant
        return (
          <li key={conv.id} className="group relative">
            <button
              type="button"
              onClick={() => onSelect(conv)}
              className={cn(
                'w-full px-4 py-3 pr-10 text-left transition-colors',
                selected ? 'bg-slate-100' : 'hover:bg-slate-50'
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <p className="line-clamp-1 text-sm font-semibold text-slate-900">
                  {conv.subject}
                </p>
                <span className="shrink-0 text-[10px] text-muted-foreground">
                  {formatShortDate((conv.lastMessageAt || conv.updatedAt || '').slice(0, 10))}
                </span>
              </div>
              {other && (
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {other.name}
                  {other.id !== currentUserId && other.role
                    ? ` · ${ROLE_LABELS[other.role] || other.role}`
                    : ''}
                </p>
              )}
              {conv.lastMessage && (
                <p className="mt-1 line-clamp-1 text-xs text-slate-600">{conv.lastMessage}</p>
              )}
            </button>
            {onDelete && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-1 top-2 h-7 w-7 text-muted-foreground opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100"
                aria-label="Supprimer la discussion"
                onClick={(e) => {
                  e.stopPropagation()
                  onDelete(conv)
                }}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            )}
          </li>
        )
      })}
    </ul>
  )
}
