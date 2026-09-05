import { createCrudService } from '@/services/api'
import { STORAGE_KEYS } from '@/utils/storage'

export const examResultService = createCrudService(STORAGE_KEYS.EXAM_RESULTS)