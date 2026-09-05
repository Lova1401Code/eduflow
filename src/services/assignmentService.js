import { httpClient } from '@/services/api'

export const assignmentService = {
  async getAll() {
    const data = await httpClient.get('/assignments')
    return Array.isArray(data) ? data : (data?.items || [])
  },

  async getById(id) {
    return httpClient.get(`/assignments/${id}`)
  },

  async getByTeacherId(teacherId) {
    return httpClient.get(`/assignments/by-teacher/${teacherId}`)
  },

  async getByClassId(classId) {
    return httpClient.get(`/assignments/by-class/${classId}`)
  },

  async getSubjectIdsByTeacher(teacherId) {
    return httpClient.get(`/assignments/subjects-by-teacher/${teacherId}`)
  },

  async getClassIdsByTeacher(teacherId) {
    return httpClient.get(`/assignments/classes-by-teacher/${teacherId}`)
  },

  async assignAllSubjects(teacherId, classId, { isResponsible = false } = {}) {
    return httpClient.post('/assignments/assign-all', { teacherId, classId, isResponsible })
  },

  async create(payload) {
    return httpClient.post('/assignments', payload)
  },

  async update(id, payload) {
    return httpClient.patch(`/assignments/${id}`, payload)
  },

  async remove(id) {
    return httpClient.del(`/assignments/${id}`)
  },

  async bulkRemove(ids = []) {
    return httpClient.post('/assignments/bulk-remove', { ids })
  },
}