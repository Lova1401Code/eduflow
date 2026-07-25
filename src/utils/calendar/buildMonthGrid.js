import { toIsoDate } from './dateRange'

/**
 * Builds a Mon–Sun grid for the given month (0-indexed).
 * @returns {{ iso: string, day: number, inCurrentMonth: boolean }[]}
 */
export function buildMonthGrid(year, month) {
  const firstOfMonth = new Date(year, month, 1)
  // JS getDay(): 0=Sun … 6=Sat → convert so Monday=0
  const mondayOffset = (firstOfMonth.getDay() + 6) % 7
  const gridStart = new Date(year, month, 1 - mondayOffset)

  const cells = []
  for (let i = 0; i < 42; i += 1) {
    const date = new Date(gridStart)
    date.setDate(gridStart.getDate() + i)
    cells.push({
      iso: toIsoDate(date),
      day: date.getDate(),
      inCurrentMonth: date.getMonth() === month,
    })
  }

  // Drop trailing week if entirely outside the month
  const lastWeek = cells.slice(35)
  if (lastWeek.every((c) => !c.inCurrentMonth)) {
    return cells.slice(0, 35)
  }

  return cells
}
