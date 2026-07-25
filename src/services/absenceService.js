import absencesSeed from '@/mock/absences.json'
import { createCrudService, STORAGE_KEYS } from '@/services/api'

const base = createCrudService(STORAGE_KEYS.ABSENCES, absencesSeed)

export const absenceService = {
  ...base,

  async getByStudentId(studentId) {
    const absences = await base.getAll()
    return absences
      .filter((a) => a.studentId === studentId)
      .sort((a, b) => b.date.localeCompare(a.date))
  },

  async getByStudentIds(studentIds = []) {
    const absences = await base.getAll()
    if (!studentIds.length) return []
    return absences
      .filter((a) => studentIds.includes(a.studentId))
      .sort((a, b) => b.date.localeCompare(a.date))
  },
}
