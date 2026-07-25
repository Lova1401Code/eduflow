export const CALENDAR_TYPES = {
  rentree: {
    label: 'Rentrée',
    chip: 'bg-sky-100 text-sky-800',
    swatch: 'bg-sky-400',
    cellTint: 'bg-sky-50/80',
  },
  vacances: {
    label: 'Vacances',
    chip: 'bg-teal-100 text-teal-800',
    swatch: 'bg-teal-500',
    cellTint: 'bg-teal-50/90',
  },
  examens: {
    label: 'Examens',
    chip: 'bg-amber-100 text-amber-900',
    swatch: 'bg-amber-400',
    cellTint: 'bg-amber-50/80',
  },
  reunion: {
    label: 'Réunion',
    chip: 'bg-slate-200 text-slate-800',
    swatch: 'bg-slate-400',
    cellTint: null,
  },
  ferie: {
    label: 'Férié',
    chip: 'bg-rose-100 text-rose-800',
    swatch: 'bg-rose-400',
    cellTint: 'bg-rose-50/90',
  },
}

export const WEEKDAY_LABELS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']

export function getCalendarType(type) {
  return (
    CALENDAR_TYPES[type] || {
      label: type,
      chip: 'bg-slate-100 text-slate-700',
      swatch: 'bg-slate-400',
      cellTint: null,
    }
  )
}

export function getCellTintClass(events = []) {
  for (const evt of events) {
    const meta = getCalendarType(evt.type)
    if (meta.cellTint) return meta.cellTint
  }
  return null
}
