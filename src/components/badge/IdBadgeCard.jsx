import { cn } from '@/utils/cn'
import { BadgeQr } from './BadgeQr'

const accentStyles = {
  sky: {
    header: 'bg-sky-600',
    ring: 'ring-sky-200',
    role: 'Élève',
  },
  violet: {
    header: 'bg-violet-600',
    ring: 'ring-violet-200',
    role: 'Enseignant',
  },
}

export function IdBadgeCard({ badge }) {
  if (!badge) return null

  const accent = accentStyles[badge.accent] || accentStyles.sky

  return (
    <article
      className={cn(
        'mx-auto w-full max-w-[280px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md',
        'print:max-w-[260px] print:shadow-none'
      )}
    >
      <div className={cn('px-4 py-3 text-center text-white', accent.header)}>
        <p className="text-[10px] font-semibold uppercase tracking-wide opacity-90">
          {badge.schoolShortName}
        </p>
        <p className="text-sm font-bold leading-tight">{badge.schoolName}</p>
        <p className="mt-1 text-xs font-medium opacity-90">{accent.role}</p>
      </div>

      <div className="flex flex-col items-center gap-3 px-4 py-5">
        <img
          src={badge.photo}
          alt={badge.fullName}
          className={cn(
            'h-24 w-24 rounded-full object-cover ring-4',
            accent.ring
          )}
        />
        <div className="text-center">
          <h2 className="text-base font-bold text-slate-900">{badge.fullName}</h2>
        </div>

        <dl className="w-full space-y-1.5 text-xs">
          {badge.lines.map((line) => (
            <div key={line.label} className="flex justify-between gap-2 border-b border-slate-100 pb-1">
              <dt className="shrink-0 text-muted-foreground">{line.label}</dt>
              <dd className="text-right font-medium text-slate-800">{line.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-1 flex flex-col items-center gap-1">
          <BadgeQr value={badge.qrValue} size={104} />
          <p className="text-[9px] text-muted-foreground">Scanner pour vérifier</p>
        </div>
      </div>
    </article>
  )
}
