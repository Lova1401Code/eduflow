import paymentsSeed from '@/mock/payments.json'
import { createCrudService, STORAGE_KEYS } from '@/services/api'

const base = createCrudService(STORAGE_KEYS.PAYMENTS, paymentsSeed)

export const paymentService = {
  ...base,

  async create(payload) {
    const items = await base.getAll()
    const nextNumber = items.length + 1
    const reference =
      payload.reference || `ECO-2026-${String(nextNumber).padStart(4, '0')}`
    return base.create({ ...payload, reference })
  },

  async getByStudentId(studentId) {
    const payments = await base.getAll()
    return payments
      .filter((p) => p.studentId === studentId)
      .sort((a, b) => b.date.localeCompare(a.date))
  },

  async getStats(filters = {}) {
    const payments = await base.getAll()
    let filtered = payments

    if (filters.classId) filtered = filtered.filter((p) => p.classId === filters.classId)
    if (filters.periodId) filtered = filtered.filter((p) => p.periodId === filters.periodId)
    if (filters.status) filtered = filtered.filter((p) => p.status === filters.status)

    const paid = filtered.filter((p) => p.status === 'payé')
    const pending = filtered.filter((p) => p.status === 'en_attente')

    const byClass = {}
    for (const p of filtered) {
      const key = p.classId
      byClass[key] = byClass[key] || { count: 0, collected: 0, pending: 0 }
      byClass[key].count += 1
      if (p.status === 'payé') byClass[key].collected += Number(p.amount) || 0
      else byClass[key].pending += Number(p.amount) || 0
    }

    const byPeriod = {}
    for (const p of filtered) {
      const key = p.periodId || p.periodLabel || 'autre'
      byPeriod[key] = byPeriod[key] || { count: 0, collected: 0, pending: 0 }
      byPeriod[key].count += 1
      if (p.status === 'payé') byPeriod[key].collected += Number(p.amount) || 0
      else byPeriod[key].pending += Number(p.amount) || 0
    }

    return {
      total: filtered.length,
      totalCollected: paid.reduce((sum, p) => sum + (Number(p.amount) || 0), 0),
      totalPending: pending.reduce((sum, p) => sum + (Number(p.amount) || 0), 0),
      paidCount: paid.length,
      pendingCount: pending.length,
      byClass,
      byPeriod,
    }
  },
}
