import { httpClient } from '@/services/api'

export const bulletinService = {
  async getConfig() {
    return httpClient.get('/bulletin/config')
  },

  async getPeriods() {
    return httpClient.get('/bulletin/periods')
  },

  async getBulletin(studentId, periodId) {
    return httpClient.get(`/bulletin/${studentId}/${periodId}`)
  },
}