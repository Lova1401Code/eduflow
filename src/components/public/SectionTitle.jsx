import { Sparkles } from 'lucide-react'
import { cn } from '@/utils/cn'

export function SectionTitle({ eyebrow, title, subtitle, align = 'center', className }) {
  return (
    <div
      className={cn(
        'mb-10',
        align === 'center' ? 'text-center' : 'text-left',
        className
      )}
    >
      {eyebrow && (
        <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-sun shadow-sm">
          <Sparkles className="h-3.5 w-3.5" />
          {eyebrow}
        </span>
      )}
      <h2 className="font-display text-3xl font-semibold text-ink sm:text-4xl">{title}</h2>
      {subtitle && (
        <p className={cn('mt-3 text-ink-soft', align === 'center' ? 'max-w-2xl mx-auto' : '')}>
          {subtitle}
        </p>
      )}
    </div>
  )
}
