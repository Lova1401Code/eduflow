import gradesSeed from '@/mock/grades.json'
import { createCrudService, STORAGE_KEYS, saveToStorage } from '@/services/api'
import { notificationService } from '@/services/notificationService'
import { academicConfigService } from '@/services/academicConfigService'
import { GRADE_TYPE_LABELS } from '@/utils/constants'
import { getActivePeriod } from '@/utils/academic'

const base = createCrudService(STORAGE_KEYS.GRADES, gradesSeed)

const gradeTypeLabel = (type) => GRADE_TYPE_LABELS[type] || 'Note'

export const gradeService = {
  ...base,

  /**
   * Flux continu sur l'année : toutes les notes sont conservées et rattachées
   * à une période scolaire. Backfill de periodId pour les anciennes notes
   * d'après leur date.
   */
  async getAll() {
    const grades = await base.getAll()
    const config = await academicConfigService.getConfig()
    const periods = config.periods || []
    if (!periods.length) return grades
    let changed = false
    for (const g of grades) {
      if (!g.periodId && g.date) {
        const period = getActivePeriod(periods, g.date)
        if (period) {
          g.periodId = period.id
          changed = true
        }
      }
    }
    if (changed) saveToStorage(STORAGE_KEYS.GRADES, grades)
    return grades
  },

  async create(payload) {
    const created = await base.create(payload)
    notificationService.add({
      title: 'Nouvelle note publiée',
      message: `${gradeTypeLabel(created.type)} · ${created.score}/20`,
      role: 'parent',
      studentIds: created.studentId ? [created.studentId] : undefined,
      link: '/parent/notes',
      type: 'grade',
    })
    notificationService.add({
      title: 'Nouvelle note',
      message: `${gradeTypeLabel(created.type)} · ${created.score}/20`,
      role: 'student',
      studentIds: created.studentId ? [created.studentId] : undefined,
      link: '/student/notes',
      type: 'grade',
    })
    return created
  },

  async update(id, payload) {
    const updated = await base.update(id, payload)
    notificationService.add({
      title: 'Note mise à jour',
      message: `${gradeTypeLabel(updated.type)} · ${updated.score}/20`,
      role: 'parent',
      studentIds: updated.studentId ? [updated.studentId] : undefined,
      link: '/parent/notes',
      type: 'grade',
    })
    return updated
  },

  async getByTeacherId(teacherId) {
    const grades = await base.getAll()
    return grades.filter((g) => g.teacherId === teacherId)
  },

  async getByStudentId(studentId) {
    const grades = await base.getAll()
    return grades.filter((g) => g.studentId === studentId)
  },

  async getByClassIds(classIds = []) {
    const grades = await base.getAll()
    if (!classIds.length) return grades
    return grades.filter((g) => classIds.includes(g.classId))
  },
}
