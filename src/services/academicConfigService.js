import configSeed from '@/mock/academic-config.json'
import { getFromStorage, saveToStorage, simulateDelay } from '@/services/api'
import { STORAGE_KEYS } from '@/utils/storage'

export const academicConfigService = {
  async getConfig() {
    await simulateDelay(200)
    return getFromStorage(STORAGE_KEYS.ACADEMIC_CONFIG, configSeed)
  },

  async saveConfig(config) {
    await simulateDelay(400)
    const sanitized = {
      ...config,
      tuition: (config.tuition && Object.keys(config.tuition).length ? config.tuition : undefined),
      fees: (config.fees && Object.keys(config.fees).length ? config.fees : undefined),
      periods: (config.periods || []).map((p, i) => ({
        id: p.id || `P${i + 1}`,
        label: p.label,
        start: p.start,
        end: p.end,
      })),
      mentions: (config.mentions || []).map((m) => ({
        min: Number(m.min) || 0,
        label: m.label,
      })),
    }
    saveToStorage(STORAGE_KEYS.ACADEMIC_CONFIG, sanitized)
    return sanitized
  },
}
