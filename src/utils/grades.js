/**
 * Calcule la moyenne pondérée d'une matière pour un élève.
 * moyenne = Σ(note × coef) / Σ(coef)
 */
export function calculateSubjectAverage(grades) {
  if (!grades?.length) return null
  const totalWeight = grades.reduce((sum, g) => sum + Number(g.coefficient || 1), 0)
  if (totalWeight === 0) return null
  const weighted = grades.reduce(
    (sum, g) => sum + Number(g.score) * Number(g.coefficient || 1),
    0
  )
  return Math.round((weighted / totalWeight) * 100) / 100
}

/**
 * Calcule les moyennes par type de note pour une matière.
 */
export function calculateTypeAverages(grades) {
  const types = ['devoir', 'interrogation', 'examen']
  const result = {}
  for (const type of types) {
    const filtered = grades.filter((g) => g.type === type)
    result[type] = {
      average: calculateSubjectAverage(filtered),
      count: filtered.length,
    }
  }
  return result
}

/**
 * Calcule la moyenne générale à partir des moyennes par matière
 * et des coefficients des matières.
 */
export function calculateGeneralAverage(subjectAverages, subjects) {
  if (!subjectAverages?.length || !subjects?.length) return null

  let totalWeight = 0
  let weighted = 0

  subjectAverages.forEach(({ subjectId, average }) => {
    if (average === null || average === undefined) return
    const subject = subjects.find((s) => s.id === subjectId)
    const coef = Number(subject?.coefficient || 1)
    totalWeight += coef
    weighted += average * coef
  })

  if (totalWeight === 0) return null
  return Math.round((weighted / totalWeight) * 100) / 100
}

/**
 * Groupe les notes d'un élève par matière et calcule les moyennes.
 */
export function getStudentAverages(studentId, grades, subjects) {
  const studentGrades = grades.filter((g) => g.studentId === studentId)
  const bySubject = {}

  studentGrades.forEach((grade) => {
    if (!bySubject[grade.subjectId]) bySubject[grade.subjectId] = []
    bySubject[grade.subjectId].push(grade)
  })

  const subjectAverages = Object.entries(bySubject).map(([subjectId, list]) => {
    const subject = subjects.find((s) => s.id === subjectId)
    return {
      subjectId,
      subjectName: subject?.name || '—',
      coefficient: subject?.coefficient || 1,
      average: calculateSubjectAverage(list),
      gradesCount: list.length,
    }
  })

  return {
    subjectAverages,
    generalAverage: calculateGeneralAverage(subjectAverages, subjects),
  }
}
