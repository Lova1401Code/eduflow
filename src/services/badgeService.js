import { httpClient } from '@/services/api'

export const badgeService = {
  async getStudentBadge(studentId) {
    return httpClient.get(`/badge/student/${studentId}`)
  },

  async getTeacherBadge(teacherId) {
    return httpClient.get(`/badge/teacher/${teacherId}`)
  },
}