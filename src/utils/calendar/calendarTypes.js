export const CALENDAR_TYPES = {
  rentree: {
    label: 'Rentrée',
    chip: 'bg-sky text-lagoon',
    swatch: 'bg-lagoon',
    cellTint: 'bg-sky/70',
  },
  vacances: {
    label: 'Vacances',
    chip: 'bg-mint text-lagoon',
    swatch: 'bg-lagoon-light',
    cellTint: 'bg-mint/80',
  },
  examens: {
    label: 'Examens',
    chip: 'bg-butter text-sun-dark',
    swatch: 'bg-sun',
    cellTint: 'bg-butter/70',
  },
  reunion: {
    label: 'Réunion',
    chip: 'bg-lavender text-royal',
    swatch: 'bg-royal',
    cellTint: null,
  },
  ferie: {
    label: 'Férié',
    chip: 'bg-rose text-sun-dark',
    swatch: 'bg-sun-dark',
    cellTint: 'bg-rose/80',
  },
}

export const WEEKDAY_LABELS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']

export function getCalendarType(type) {
  return (
    CALENDAR_TYPES[type] || {
      label: type,
      chip: 'bg-cream-deep text-ink',
      swatch: 'bg-ink-soft',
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
