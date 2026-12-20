export function CalendarLegend({ types }) {
  const entries = Object.entries(types)

  return (
    <ul className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2">
      {entries.map(([key, meta]) => (
        <li key={key} className="flex items-center gap-2 text-sm font-medium text-ink-soft">
          <span
            className={`inline-block h-3 w-3 rounded-full ${meta.swatch}`}
            aria-hidden
          />
          <span>{meta.label}</span>
        </li>
      ))}
    </ul>
  )
}
