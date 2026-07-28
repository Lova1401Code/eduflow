import { absenceService } from '@/services/absenceService'
import { classService } from '@/services/classService'
import { gradeService } from '@/services/gradeService'
import { studentService } from '@/services/studentService'
import { subjectService } from '@/services/subjectService'
import { timetableService } from '@/services/timetableService'

function averageScore(grades = []) {
  if (!grades.length) return null
  const total = grades.reduce((sum, g) => sum + Number(g.score), 0)
  return Number((total / grades.length).toFixed(2))
}

export const portalService = {
  async getChildren(studentIds = []) {
    return studentService.getByIds(studentIds)
  },

  async getChildGrades(studentId) {
    const [grades, subjects] = await Promise.all([
      gradeService.getByStudentId(studentId),
      subjectService.getAll(),
    ])
    const byId = Object.fromEntries(subjects.map((s) => [s.id, s]))
    return grades
      .map((g) => ({
        ...g,
        subjectName: byId[g.subjectId]?.name || g.subjectId,
      }))
      .sort((a, b) => b.date.localeCompare(a.date))
  },

  async getChildAbsences(studentId) {
    const [absences, subs] = await Promise.all([
      absenceService.getByStudentId(studentId),
      subjectService.getAll(),
    ])
    const subjectMap = Object.fromEntries(subs.map((s) => [s.id, s.name]))
    return absences.map((a) => ({
      ...a,
      subjectName: subjectMap[a.subjectId] || null,
    }))
  },

  async getParentDashboard(studentIds = []) {
    const children = await this.getChildren(studentIds)
    const absences = await absenceService.getByStudentIds(studentIds)
    const gradeLists = await Promise.all(
      studentIds.map((id) => gradeService.getByStudentId(id))
    )
    const allGrades = gradeLists.flat()

    return {
      children,
      childrenCount: children.length,
      recentAbsences: absences.slice(0, 5),
      absencesCount: absences.length,
      average: averageScore(allGrades),
      gradesCount: allGrades.length,
    }
  },

  async getStudentContext(studentId) {
    if (!studentId) return null
    const student = await studentService.getById(studentId)
    const [klass, grades, absences, timetable, subjects] = await Promise.all([
      classService.getById(student.classId),
      gradeService.getByStudentId(studentId),
      absenceService.getByStudentId(studentId),
      timetableService.getByClassId(student.classId),
      subjectService.getAll(),
    ])
    const byId = Object.fromEntries(subjects.map((s) => [s.id, s]))
    const enrichedGrades = grades
      .map((g) => ({
        ...g,
        subjectName: byId[g.subjectId]?.name || g.subjectId,
      }))
      .sort((a, b) => b.date.localeCompare(a.date))

    const slots = (timetable.slots || []).map((slot) => ({
      ...slot,
      subjectName: byId[slot.subjectId]?.name || slot.subjectId,
    }))

    return {
      student,
      class: klass,
      grades: enrichedGrades,
      absences,
      average: averageScore(grades),
      slots,
    }
  },

  async getStudentSchedule(studentId) {
    const ctx = await this.getStudentContext(studentId)
    return ctx ? { class: ctx.class, slots: ctx.slots } : { class: null, slots: [] }
  },
}
