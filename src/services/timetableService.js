import timetableSeed from '@/mock/timetable.json'
import { getFromStorage, simulateDelay, STORAGE_KEYS } from '@/services/api'

export const timetableService = {
  async getAll() {
    await simulateDelay()
    return getFromStorage(STORAGE_KEYS.TIMETABLE, timetableSeed)
  },

  async getByClassId(classId) {
    const all = await this.getAll()
    return all.find((t) => t.classId === classId) || { classId, slots: [] }
  },
}
