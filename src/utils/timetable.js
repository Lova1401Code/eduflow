export function timesOverlap(aStart, aEnd, bStart, bEnd) {
  return aStart < bEnd && bStart < aEnd
}

export function findOverlaps(slots = [], candidate) {
  return slots.filter(
    (s) =>
      s.id !== candidate.id &&
      s.day === candidate.day &&
      timesOverlap(s.start, s.end, candidate.start, candidate.end)
  )
}

export function findRoomConflicts(slots = [], candidate) {
  if (!candidate.room) return []
  return slots.filter(
    (s) =>
      s.id !== candidate.id &&
      s.room &&
      String(s.room).toLowerCase() === String(candidate.room).toLowerCase() &&
      s.day === candidate.day &&
      timesOverlap(s.start, s.end, candidate.start, candidate.end)
  )
}

export function hasTimeConflict(slots = [], candidate) {
  return findOverlaps(slots, candidate).length > 0
}

export function hasRoomConflict(slots = [], candidate) {
  return findRoomConflicts(slots, candidate).length > 0
}
