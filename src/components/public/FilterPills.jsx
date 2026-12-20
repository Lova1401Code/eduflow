import { cn } from '@/utils/cn'

export function FilterPills({ items = [], value, onChange, className }) {
  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      {items.map((item) => {
        const isActive = item.value === value
        return (
          <button
            key={item.value}
            type="button"
            onClick={() => onChange(item.value)}
            className={cn(
              'rounded-full px-4 py-2 text-sm font-semibold transition-all',
              isActive
                ? 'bg-sun text-white shadow-md shadow-sun/25'
                : 'bg-white text-ink-soft shadow-sm hover:text-ink hover:shadow'
            )}
          >
            {item.label}
          </button>
        )
      })}
    </div>
  )
}
