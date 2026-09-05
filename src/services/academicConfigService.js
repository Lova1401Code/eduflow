import { httpClient } from '@/services/api'

export const academicConfigService = {
  async getConfig() {
    return httpClient.get('/academic-config')
  },

  async saveConfig(config) {
    return httpClient.put('/academic-config', config)
  },
}