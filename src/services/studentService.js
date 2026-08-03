import studentsSeed from '@/mock/students.json'
import { createCrudService, STORAGE_KEYS } from '@/services/api'
import { notificationService } from '@/services/notificationService'

const base = createCrudService(STORAGE_KEYS.STUDENTS, studentsSeed)

export const studentService = {
  ...base,

  async create(payload) {
    const created = await base.create(payload)
    notificationService.add({
      title: 'Nouvel élève inscrit',
      message: `${created.firstName} ${created.lastName} — ${created.matricule || ''}`.trim(),
      role: 'admin',
      link: '/admin/eleves',
      type: 'student',
    })
    return created
  },

  async getByClassIds(classIds = []) {
    const students = await base.getAll()
    if (!classIds.length) return students
    return students.filter((s) => classIds.includes(s.classId))
  },

  async getByIds(ids = []) {
    const students = await base.getAll()
    if (!ids.length) return []
    const set = new Set(ids)
    return students.filter((s) => set.has(s.id))
  },
}
