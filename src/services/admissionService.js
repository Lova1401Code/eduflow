import { httpClient } from '@/services/api'

export const admissionService = {
  async getAll() {
    const data = await httpClient.get('/admission-requests')
    return Array.isArray(data) ? data : (data?.items || [])
  },

  async getById(id) {
    return httpClient.get(`/admission-requests/${id}`)
  },

  async getAdmittedByExam(exam, year) {
    return httpClient.get(`/admission-requests/admitted/${exam}/${year}`)
  },

  async apply(payload) {
    return httpClient.post('/admission-requests/apply', payload)
  },

  async setStatus(id, status) {
    return httpClient.patch(`/admission-requests/${id}/status`, { status })
  },

  async remove(id) {
    return httpClient.del(`/admission-requests/${id}`)
  },
}