import gradesSeed from '@/mock/grades.json'
import { createCrudService, STORAGE_KEYS } from '@/services/api'
import { notificationService } from '@/services/notificationService'
import { GRADE_TYPE_LABELS } from '@/utils/constants'

const base = createCrudService(STORAGE_KEYS.GRADES, gradesSeed)

const gradeTypeLabel = (type) => GRADE_TYPE_LABELS[type] || 'Note'

export const gradeService = {
  ...base,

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
