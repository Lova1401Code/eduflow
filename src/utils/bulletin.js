import { getStudentAverages } from '@/utils/grades'

/**
 * Filter grades whose date falls within [period.start, period.end] (inclusive).
 */
export function filterGradesByPeriod(grades = [], period) {
  if (!period?.start || !period?.end) return grades
  return grades.filter((g) => g.date >= period.start && g.date <= period.end)
}

/**
 * Mention from average using config thresholds (sorted desc by min).
 * @param {number|null} average
 * @param {{ min: number, label: string }[]} mentions
 */
export function getMention(average, mentions = []) {
  if (average === null || average === undefined || Number.isNaN(Number(average))) {
    return '—'
  }
  const sorted = [...mentions].sort((a, b) => b.min - a.min)
  const found = sorted.find((m) => average >= m.min)
  return found?.label || '—'
}

/**
 * Build bulletin subject rows + general average + mention for a period.
 */
export function buildBulletinRows(studentId, grades, subjects, period, mentions = []) {
  const periodGrades = filterGradesByPeriod(grades, period)
  const { subjectAverages, generalAverage } = getStudentAverages(
    studentId,
    periodGrades,
    subjects
  )

  const rows = [...subjectAverages].sort((a, b) =>
    a.subjectName.localeCompare(b.subjectName, 'fr')
  )

  return {
    rows,
    generalAverage,
    mention: getMention(generalAverage, mentions),
    gradesCount: periodGrades.filter((g) => g.studentId === studentId).length,
  }
}
