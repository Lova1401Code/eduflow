import paymentsSeed from '@/mock/payments.json'
import { createCrudService, STORAGE_KEYS } from '@/services/api'
import { notificationService } from '@/services/notificationService'
import { academicConfigService } from '@/services/academicConfigService'

const base = createCrudService(STORAGE_KEYS.PAYMENTS, paymentsSeed)

const YEAR = new Date().getFullYear()

function nextReference(items) {
  let max = 0
  for (const p of items) {
    const match = String(p.reference || '').match(/ECO-\d{4}-(\d{4})/)
    if (match) max = Math.max(max, Number(match[1]))
  }
  return `ECO-${YEAR}-${String(max + 1).padStart(4, '0')}`
}

const today = () => new Date().toISOString().slice(0, 10)

export function getEffectiveStatus(payment) {
  if (payment.status === 'payé') return 'payé'
  if (payment.date < today()) return 'en retard'
  return 'en_attente'
}

export const paymentService = {
  ...base,

  async create(payload) {
    const items = await base.getAll()
    const reference =
      payload.reference || nextReference(items)
    const created = await base.create({ ...payload, type: payload.type || 'ecolage', reference })
    notificationService.add({
      title: 'Nouveau paiement',
      message: `${reference} — ${Number(created.amount || 0).toLocaleString('fr-FR')} Ar`,
      role: 'admin',
      link: '/admin/ecolage',
      type: 'payment',
      channels: ['inapp'],
    })
    notificationService.add({
      title: 'Paiement enregistré',
      message: `Référence ${reference} · ${created.periodLabel || ''}`.trim(),
      role: 'parent',
      studentIds: created.studentId ? [created.studentId] : undefined,
      link: '/parent/dashboard',
      type: 'payment',
    })
    return created
  },

  async getByStudentId(studentId) {
    const payments = await base.getAll()
    return payments
      .filter((p) => p.studentId === studentId)
      .sort((a, b) => b.date.localeCompare(a.date))
  },

  async getStudentBalance(studentId) {
    const [payments, config] = await Promise.all([
      this.getByStudentId(studentId),
      academicConfigService.getConfig(),
    ])
    const tuition = config.tuition || {}
    const fees = config.fees || {}
    const now = today()
    let expected = (Number(fees.dossier) || 0) + (Number(fees.inscription) || 0)
    for (const p of config.periods || []) {
      if (p.start <= now) expected += Number(tuition[p.id]) || 0
    }
    const paid = payments
      .filter((p) => p.status === 'payé')
      .reduce((sum, p) => sum + (Number(p.amount) || 0), 0)
    const pending = payments
      .filter((p) => p.status === 'en_attente')
      .reduce((sum, p) => sum + (Number(p.amount) || 0), 0)
    return {
      expected,
      paid,
      pending,
      balance: Math.max(0, expected - paid),
      overdue: payments.filter((p) => getEffectiveStatus(p) === 'en retard').length,
    }
  },

  /**
   * Précrée les échéances attendues d'un élève : écolage par période (config.tuition)
   * ainsi que les frais de dossier et d'inscription (config.fees), en statut « en attente ».
   * Déduplique par (studentId, type, periodId).
   */
  async createExpectedPayments({ studentId, classId }) {
    const [config, payments] = await Promise.all([
      academicConfigService.getConfig(),
      base.getAll(),
    ])
    const tuition = config.tuition || {}
    const fees = config.fees || {}
    const now = today()

    let items = [...payments]
    const has = (type, periodId) =>
      items.some(
        (p) =>
          p.studentId === studentId &&
          (p.type || 'ecolage') === type &&
          (p.periodId || '') === (periodId || '')
      )

    const created = []
    const make = async (data) => {
      const reference = nextReference(items)
      const record = await base.create({
        ...data,
        type: data.type || 'ecolage',
        reference,
        date: now,
      })
      items = [record, ...items]
      return record
    }

    for (const period of config.periods || []) {
      const amount = Number(tuition[period.id]) || 0
      if (amount > 0 && !has('ecolage', period.id)) {
        created.push(
          await make({
            studentId,
            classId,
            periodId: period.id,
            periodLabel: period.label || period.id,
            amount,
            method: '',
            status: 'en_attente',
            note: 'Échéance écolage automatique',
          })
        )
      }
    }

    const extras = [
      { type: 'dossier', amount: Number(fees.dossier) || 0, label: 'Frais de dossier' },
      { type: 'inscription', amount: Number(fees.inscription) || 0, label: "Frais d'inscription" },
    ]
    for (const e of extras) {
      if (e.amount > 0 && !has(e.type, '')) {
        created.push(
          await make({
            studentId,
            classId,
            periodId: '',
            periodLabel: e.label,
            amount: e.amount,
            method: '',
            status: 'en_attente',
            note: `${e.label} automatique`,
          })
        )
      }
    }

    if (created.length) {
      notificationService.add({
        title: 'Échéances générées',
        message: `${created.length} paiement(s) attendu(s) créé(s)`,
        role: 'admin',
        link: '/admin/ecolage',
        type: 'payment',
        channels: ['inapp'],
      })
    }
    return created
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
