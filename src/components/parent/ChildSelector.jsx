import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export function ChildSelector({ students = [], value, onChange }) {
  if (!students.length) return null
  if (students.length === 1) {
    const child = students[0]
    return (
      <p className="text-sm text-muted-foreground">
        Élève : <span className="font-medium text-foreground">{child.firstName} {child.lastName}</span>
      </p>
    )
  }

  return (
    <div className="w-full max-w-xs">
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger>
          <SelectValue placeholder="Choisir un enfant" />
        </SelectTrigger>
        <SelectContent>
          {students.map((child) => (
            <SelectItem key={child.id} value={child.id}>
              {child.firstName} {child.lastName}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
