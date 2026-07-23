import gradesSeed from '@/mock/grades.json'
import { createCrudService, STORAGE_KEYS } from '@/services/api'

const base = createCrudService(STORAGE_KEYS.GRADES, gradesSeed)

export const gradeService = {
  ...base,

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
