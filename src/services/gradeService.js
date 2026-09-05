import { httpClient } from '@/services/api'

export const gradeService = {
  async getAll() {
    const data = await httpClient.get('/grades', { limit: 500 })
    return data?.items || []
  },

  async getById(id) {
    return httpClient.get(`/grades/${id}`)
  },

  async getByStudentId(studentId) {
    return httpClient.get(`/grades/by-student/${studentId}`)
  },

  async getByTeacherId(teacherId) {
    return httpClient.get(`/grades/by-teacher/${teacherId}`)
  },

  async getByClassIds(classIds = []) {
    // Fetch per class from grades endpoint
    const all = await this.getAll()
    const set = new Set(classIds)
    return all.filter((g) => set.has(g.classId))
  },

  async create(payload) {
    return httpClient.post('/grades', payload)
  },

  async update(id, payload) {
    return httpClient.patch(`/grades/${id}`, payload)
  },

  async remove(id) {
    return httpClient.del(`/grades/${id}`)
  },
}