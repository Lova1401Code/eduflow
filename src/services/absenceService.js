import { httpClient } from '@/services/api'

export const absenceService = {
  async getAll() {
    const data = await httpClient.get('/absences', { limit: 500 })
    return data?.items || []
  },

  async getById(id) {
    return httpClient.get(`/absences/${id}`)
  },

  async getByStudentId(studentId) {
    return httpClient.get(`/absences/by-student/${studentId}`)
  },

  async getByStudentIds(studentIds = []) {
    const all = await this.getAll()
    const set = new Set(studentIds)
    return all.filter((a) => set.has(a.studentId))
  },

  async getByClassAndDate(classId, date) {
    return httpClient.get('/absences', { classId, date })
  },

  async getByClassIds(classIds = []) {
    const all = await this.getAll()
    const set = new Set(classIds)
    return all.filter((a) => set.has(a.classId))
  },

  async getByTeacherId(teacherId) {
    return httpClient.get(`/absences/by-teacher/${teacherId}`)
  },

  async create(payload) {
    return httpClient.post('/absences', payload)
  },

  async bulkCreate(records) {
    return httpClient.post('/absences/bulk', { records })
  },

  async update(id, payload) {
    return httpClient.patch(`/absences/${id}`, payload)
  },

  async updateJustification(id, { justified, justification }) {
    return httpClient.patch(`/absences/${id}/justification`, { justified, justification })
  },

  async submitJustification(id, payload) {
    return httpClient.post(`/absences/${id}/submit-justification`, payload)
  },

  async getPendingJustifications() {
    return httpClient.get('/absences/pending-justifications')
  },

  async getStats(opts = {}) {
    return httpClient.get('/absences/stats', opts)
  },

  async remove(id) {
    return httpClient.del(`/absences/${id}`)
  },
}

export const MAX_ATTACHMENT_BYTES = 1024 * 1024

export function validateAttachment(file) {
  if (!file) return false
  const allowed = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg']
  if (!allowed.includes(file.type)) return false
  if (file.size > MAX_ATTACHMENT_BYTES) return false
  return true
}