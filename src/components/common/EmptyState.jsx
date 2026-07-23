import { Inbox } from 'lucide-react'
import { cn } from '@/utils/cn'

export function EmptyState({ title = 'Aucun résultat', description = 'Essayez de modifier vos filtres.', icon: Icon = Inbox, className, action }) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-white py-16 text-center', className)}>
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-primary">
        <Icon className="h-6 w-6" />
      </div>
      <div>
        <h3 className="font-semibold text-foreground">{title}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
  )
}
