import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function CalendarToolbar({ monthLabel, onPrev, onNext }) {
  return (
    <div className="mb-6 flex items-center justify-between gap-4">
      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={onPrev}
        aria-label="Mois précédent"
      >
        <ChevronLeft className="h-5 w-5" />
      </Button>
      <h2 className="text-center text-xl font-semibold capitalize text-slate-900 sm:text-2xl">
        {monthLabel}
      </h2>
      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={onNext}
        aria-label="Mois suivant"
      >
        <ChevronRight className="h-5 w-5" />
      </Button>
    </div>
  )
}
