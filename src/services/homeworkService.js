import { httpClient } from '@/services/api'

export const homeworkService = {
  async getAll() {
    const data = await httpClient.get('/homeworks', { limit: 500 })
    return data?.items || data || []
  },

  async getById(id) {
    return httpClient.get(`/homeworks/${id}`)
  },

  async getByTeacherId(teacherId) {
    return httpClient.get(`/homeworks/by-teacher/${teacherId}`)
  },

  async getByClassId(classId) {
    return httpClient.get(`/homeworks/by-class/${classId}`)
  },

  async getByClassIds(classIds = []) {
    const all = await this.getAll()
    const set = new Set(classIds)
    return all.filter((h) => set.has(h.classId))
  },

  async createHomework(payload) {
    return httpClient.post('/homeworks', payload)
  },

  async create(payload) {
    return httpClient.post('/homeworks', payload)
  },

  async update(id, payload) {
    return httpClient.patch(`/homeworks/${id}`, payload)
  },

  async remove(id) {
    return httpClient.del(`/homeworks/${id}`)
  },

  getSubmissions(homeworkId) {
    return httpClient.get(`/homeworks/${homeworkId}/submissions`)
  },

  getSubmissionForStudent(homeworkId, studentId) {
    return httpClient.get(`/homeworks/${homeworkId}/submissions/${studentId}`)
  },

  getSubmissionsByStudent(studentId) {
    return httpClient.get(`/homeworks/submissions/by-student/${studentId}`)
  },

  getSubmissionCounts(homeworkIds = []) {
    return httpClient.get('/homeworks/submission-counts', {
      ids: homeworkIds.join(','),
    })
  },

  async submitHomework(homeworkId, studentId, { note, fileName, fileDataUrl }) {
    return httpClient.post(`/homeworks/${homeworkId}/submit`, {
      studentId, note, fileName, fileDataUrl,
    })
  },
}

export function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('Lecture du fichier impossible'))
    reader.readAsDataURL(file)
  })
}