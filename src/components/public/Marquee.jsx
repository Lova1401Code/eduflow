import { Sparkles } from 'lucide-react'

export function Marquee({ items = [], className = '' }) {
  const row = [...items, ...items]
  return (
    <div className={`overflow-hidden bg-marquee py-5 ${className}`}>
      <div className="flex w-max animate-marquee items-center gap-10">
        {row.map((item, i) => (
          <div
            key={`${item}-${i}`}
            className="flex shrink-0 items-center gap-10 font-display text-2xl font-semibold text-royal sm:text-3xl"
          >
            <span className="whitespace-nowrap">{item}</span>
            <Sparkles className="h-6 w-6 shrink-0 text-royal/60" />
          </div>
        ))}
      </div>
    </div>
  )
}
