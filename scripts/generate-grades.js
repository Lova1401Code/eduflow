import { readFileSync, writeFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const mockDir = join(__dirname, '..', 'src', 'mock')

const students = JSON.parse(readFileSync(join(mockDir, 'students.json'), 'utf-8'))
const teachers = JSON.parse(readFileSync(join(mockDir, 'teachers.json'), 'utf-8'))
const subjects = JSON.parse(readFileSync(join(mockDir, 'subjects.json'), 'utf-8'))

const periods = [
  { id: 'S1', start: '2025-09-01', end: '2026-01-31' },
  { id: 'S2', start: '2026-02-01', end: '2026-07-10' },
]

const gradeTypes = [
  { type: 'devoir', coefficient: 2 },
  { type: 'devoir', coefficient: 2 },
  { type: 'interrogation', coefficient: 1 },
  { type: 'interrogation', coefficient: 1 },
  { type: 'examen', coefficient: 3 },
]

function seededRandom(seed) {
  let s = seed
  return () => {
    s = (s * 16807 + 0) % 2147483647
    return (s - 1) / 2147483646
  }
}

function gaussianRandom(rng) {
  let u = 0, v = 0
  while (u === 0) u = rng()
  while (v === 0) v = rng()
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v)
}

const subjectTeacherMap = {}
for (const t of teachers) {
  for (const sid of t.subjectIds) {
    if (!subjectTeacherMap[sid]) subjectTeacherMap[sid] = []
    subjectTeacherMap[sid].push(t.id)
  }
}

function pickTeacher(subjectId, studentIndex) {
  const list = subjectTeacherMap[subjectId]
  if (!list?.length) return teachers[0].id
  return list[studentIndex % list.length]
}

function getAppreciation(average) {
  if (average === null) return ''
  if (average >= 16) return 'Excellent travail, félicitations.'
  if (average >= 14) return 'Bon travail, continuez ainsi.'
  if (average >= 12) return 'Travail satisfaisant, des progrès sont possibles.'
  if (average >= 10) return 'Travail acceptable, effort à fournir.'
  if (average >= 8) return 'Travail insuffisant, un effort important est nécessaire.'
  return 'Très insuffisant, il faut redoubler d\'efforts.'
}

function getGeneralAppreciation(average) {
  if (average === null) return ''
  if (average >= 16) return 'Élève brillant(e). Résultats très satisfaisants dans l\'ensemble des matières.'
  if (average >= 14) return 'Élève sérieux(se). Bonnes performances à encourager.'
  if (average >= 12) return 'Élève correct(e). Peut progresser davantage avec plus de rigueur.'
  if (average >= 10) return 'Élève passable. Des efforts soutenus sont nécessaires.'
  if (average >= 8) return 'Élève en difficulté. Un accompagnement renforcé est recommandé.'
  return 'Élève en grande difficulté. Des mesures correctives urgentes sont indispensables.'
}

const rng = seededRandom(42)

const studentProfiles = {}
for (const s of students) {
  const seed = s.id.charCodeAt(4) * 100 + s.id.charCodeAt(5) * 10 + s.id.charCodeAt(6)
  const profileRng = seededRandom(seed)
  studentProfiles[s.id] = {
    base: 4 + profileRng() * 14,
    variance: 1 + profileRng() * 3,
  }
}

const grades = []
let idCounter = 1

for (const student of students) {
  const profile = studentProfiles[student.id]
  const studentIdx = parseInt(student.id.replace('stu-', ''), 10) - 1

  for (const subject of subjects) {
    const subjectBonus = (gaussianRandom(rng) * 1.5)

    for (const period of periods) {
      const periodOffset = period.id === 'S2' ? (gaussianRandom(rng) * 0.5) : 0

      for (const gt of gradeTypes) {
        const monthRange = period.id === 'S1'
          ? [9, 10, 11, 12, 1]
          : [2, 3, 4, 5, 6]

        const typeIndex = gradeTypes.indexOf(gt)
        const monthOffset = Math.floor(typeIndex * (monthRange.length / gradeTypes.length))
        const month = monthRange[Math.min(monthOffset, monthRange.length - 1)]
        const day = 5 + Math.floor(rng() * 20)
        const actualMonth = month < 10 ? `0${month}` : `${month}`
        const actualDay = day < 10 ? `0${day}` : `${day}`
        const year = month >= 9 ? '2025' : '2026'
        const date = `${year}-${actualMonth}-${actualDay}`

        let score = profile.base + subjectBonus + periodOffset + gaussianRandom(rng) * profile.variance

        if (gt.type === 'examen') {
          score += gaussianRandom(rng) * 1
        }

        score = Math.max(0, Math.min(20, score))
        score = Math.round(score * 4) / 4

        const teacherId = pickTeacher(subject.id, studentIdx)

        grades.push({
          id: `grd-${String(idCounter++).padStart(4, '0')}`,
          studentId: student.id,
          classId: student.classId,
          subjectId: subject.id,
          teacherId,
          type: gt.type,
          score,
          coefficient: gt.coefficient,
          date,
          comment: '',
        })
      }
    }
  }
}

function computeSubjectAverages(studentId, studentGrades, _subjectsList) {
  const bySubject = {}
  for (const g of studentGrades) {
    if (g.studentId !== studentId) continue
    if (!bySubject[g.subjectId]) bySubject[g.subjectId] = []
    bySubject[g.subjectId].push(g)
  }

  const avgs = {}
  for (const [sid, list] of Object.entries(bySubject)) {
    const totalW = list.reduce((s, g) => s + g.coefficient, 0)
    const weighted = list.reduce((s, g) => s + g.score * g.coefficient, 0)
    avgs[sid] = totalW > 0 ? Math.round((weighted / totalW) * 100) / 100 : null
  }
  return avgs
}

function computeGeneralAverage(subjectAverages, subjectsList) {
  let totalW = 0, weighted = 0
  for (const [sid, avg] of Object.entries(subjectAverages)) {
    if (avg === null) continue
    const subj = subjectsList.find((s) => s.id === sid)
    const coef = subj?.coefficient || 1
    totalW += coef
    weighted += avg * coef
  }
  return totalW > 0 ? Math.round((weighted / totalW) * 100) / 100 : null
}

for (const period of periods) {
  const periodGrades = grades.filter((g) => g.date >= period.start && g.date <= period.end)

  for (const student of students) {
    const studentPeriodGrades = periodGrades.filter((g) => g.studentId === student.id)
    const subjectAvgs = computeSubjectAverages(student.id, studentPeriodGrades, subjects)
    const generalAvg = computeGeneralAverage(subjectAvgs, subjects)

    for (const g of studentPeriodGrades) {
      const subAvg = subjectAvgs[g.subjectId]
      g.comment = getAppreciation(subAvg)
    }

    const generalComment = getGeneralAppreciation(generalAvg)
    for (const g of studentPeriodGrades) {
      if (g.type === 'examen') {
        g.comment = generalComment || g.comment
      }
    }
  }
}

grades.sort((a, b) => a.date.localeCompare(b.date) || a.studentId.localeCompare(b.studentId))

writeFileSync(join(mockDir, 'grades.json'), JSON.stringify(grades, null, 2), 'utf-8')

console.log(`✅ ${grades.length} notes générées`)
console.log(`   Élèves: ${students.length}`)
console.log(`   Matières: ${subjects.length}`)
console.log(`   Périodes: ${periods.map((p) => p.id).join(', ')}`)
console.log(`   Notes/élève: ${grades.length / students.length}`)
console.log(`   Notes/matière: ${grades.length / subjects.length}`)

const byStudent = {}
for (const g of grades) {
  byStudent[g.studentId] = (byStudent[g.studentId] || 0) + 1
}
const counts = Object.values(byStudent)
console.log(`   Min notes/élève: ${Math.min(...counts)}`)
console.log(`   Max notes/élève: ${Math.max(...counts)}`)
