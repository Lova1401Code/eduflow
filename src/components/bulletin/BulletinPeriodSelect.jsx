import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export function BulletinPeriodSelect({ periods = [], value, onChange, periodMode }) {
  if (!periods.length) return null

  const modeLabel = periodMode === 'bimestre' ? 'Bimestre' : 'Semestre'

  return (
    <div className="w-full max-w-xs space-y-1.5">
      <p className="text-xs font-medium text-muted-foreground">
        Période ({modeLabel})
      </p>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger>
          <SelectValue placeholder="Choisir une période" />
        </SelectTrigger>
        <SelectContent>
          {periods.map((period) => (
            <SelectItem key={period.id} value={period.id}>
              {period.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
