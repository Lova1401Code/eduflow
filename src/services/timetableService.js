import { httpClient } from '@/services/api'

export const timetableService = {
  async getAll() {
    const data = await httpClient.get('/timetable')
    return Array.isArray(data) ? data : (data?.items || [])
  },

  async getByClassId(classId) {
    return httpClient.get(`/timetable/by-class/${classId}`)
  },

  async getByClassWithNames(classId) {
    return httpClient.get(`/timetable/by-class/${classId}/names`)
  },

  async getByTeacherId(teacherId) {
    return httpClient.get(`/timetable/by-teacher/${teacherId}`)
  },

  async saveClassSlots(classId, slots) {
    return httpClient.put(`/timetable/${classId}`, { slots })
  },

  async addSlot(classId, slot) {
    return httpClient.post(`/timetable/${classId}/slot`, slot)
  },

  async removeSlot(classId, slotId) {
    return httpClient.del(`/timetable/${classId}/slot/${slotId}`)
  },

  async clearClass(classId) {
    return httpClient.del(`/timetable/${classId}`)
  },
}