import { httpClient } from '@/services/api'

export const portalService = {
  async getChildren(studentIds = []) {
    return httpClient.get('/portal/parent/dashboard', {
      studentIds: studentIds.join(','),
    })
  },

  async getChildGrades(studentId) {
    return httpClient.get(`/portal/parent/grades/${studentId}`)
  },

  async getChildAbsences(studentId) {
    return httpClient.get(`/portal/parent/absences/${studentId}`)
  },

  async getParentDashboard(studentIds = []) {
    return httpClient.get('/portal/parent/dashboard', {
      studentIds: studentIds.join(','),
    })
  },

  async getStudentContext(studentId) {
    return httpClient.get(`/portal/student/context/${studentId}`)
  },

  async getStudentSchedule(studentId) {
    return httpClient.get(`/portal/student/schedule/${studentId}`)
  },
}