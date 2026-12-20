import { ChevronLeft, ChevronRight } from 'lucide-react'

export function CalendarToolbar({ monthLabel, onPrev, onNext }) {
  return (
    <div className="mb-6 flex items-center justify-between gap-4">
      <button
        type="button"
        onClick={onPrev}
        aria-label="Mois précédent"
        className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-ink shadow-sm transition-all hover:shadow-md"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <h2 className="text-center font-display text-2xl font-semibold text-ink sm:text-3xl">
        {monthLabel}
      </h2>
      <button
        type="button"
        onClick={onNext}
        aria-label="Mois suivant"
        className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-ink shadow-sm transition-all hover:shadow-md"
      >
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  )
}
