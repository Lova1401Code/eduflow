import studentsSeed from '@/mock/students.json'
import { createCrudService, STORAGE_KEYS } from '@/services/api'

const base = createCrudService(STORAGE_KEYS.STUDENTS, studentsSeed)

export const studentService = {
  ...base,

  async getByClassIds(classIds = []) {
    const students = await base.getAll()
    if (!classIds.length) return students
    return students.filter((s) => classIds.includes(s.classId))
  },
}
