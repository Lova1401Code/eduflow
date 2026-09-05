import { httpClient } from '@/services/api'

export const paymentService = {
  async getAll() {
    const data = await httpClient.get('/payments', { limit: 500 })
    return data?.items || []
  },

  async getById(id) {
    return httpClient.get(`/payments/${id}`)
  },

  async getByStudentId(studentId) {
    return httpClient.get(`/payments/by-student/${studentId}`)
  },

  async getStudentBalance(studentId) {
    return httpClient.get(`/payments/balance/${studentId}`)
  },

  async getPendingReconciliation() {
    return httpClient.get('/payments/pending-reconciliation')
  },

  async getStats(opts = {}) {
    return httpClient.get('/payments/stats', opts)
  },

  async create(payload) {
    return httpClient.post('/payments', payload)
  },

  async initiatePayment(payload) {
    return httpClient.post('/payments/initiate', payload)
  },

  async update(id, payload) {
    return httpClient.patch(`/payments/${id}`, payload)
  },

  async reconcile(id) {
    return httpClient.post(`/payments/${id}/reconcile`)
  },

  async reconcileAll() {
    return httpClient.post('/payments/reconcile-all')
  },

  async sendOverdueReminders() {
    // Backend handles this
    return { success: true }
  },

  async remove(id) {
    return httpClient.del(`/payments/${id}`)
  },
}

export function getEffectiveStatus(payment) {
  if (payment.status === 'payé') return 'payé'
  if (payment.status === 'en_attente') return 'en retard'
  return payment.status
}

export function isValidTransactionRef(ref) {
  return /^[A-Za-z0-9-]{8,16}$/.test(ref || '')
}

export function validateMobileMoney({ operator, phone, transactionRef }) {
  return operator && phone && transactionRef && isValidTransactionRef(transactionRef)
}