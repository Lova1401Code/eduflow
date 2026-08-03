import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { cn } from '@/utils/cn'

export function DetailsDialog({ open, onOpenChange, title, fields = [], footer, children }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        {children}
        <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
          {fields.map((field) => (
            <div key={field.label} className={cn('space-y-1', field.full && 'sm:col-span-2')}>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {field.label}
              </p>
              <div className="text-sm leading-relaxed">{field.value || '—'}</div>
            </div>
          ))}
        </div>
        {footer}
      </DialogContent>
    </Dialog>
  )
}
