import { httpClient } from '@/services/api'

export const aiService = {
  async chat(message) {
    const data = await httpClient.post('/ai/chat', { message }, { silent: true })
    return data.answer
  },
}