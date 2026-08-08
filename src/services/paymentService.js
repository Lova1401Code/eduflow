import paymentsSeed from '@/mock/payments.json'
import { createCrudService, STORAGE_KEYS, saveToStorage, getFromStorage, simulateDelay } from '@/services/api'
import { notificationService } from '@/services/notificationService'
import { academicConfigService } from '@/services/academicConfigService'
import { deliveryService } from '@/services/deliveryService'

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

/**
 * Validation simulée d'une référence de transaction Mobile Money.
 * Format attendu : 8 à 16 caractères alphanumériques.
 */
export function isValidTransactionRef(ref) {
  return /^[A-Za-z0-9-]{8,16}$/.test(String(ref || '').trim())
}

export async function validateMobileMoney({ operator, phone, transactionRef }) {
  await simulateDelay(500)
  const ref = String(transactionRef || '').trim()
  if (!operator) return { valid: false, reason: 'Opérateur requis' }
  if (!String(phone || '').trim()) return { valid: false, reason: 'Numéro de téléphone requis' }
  if (!isValidTransactionRef(ref)) {
    return {
      valid: false,
      reason: 'Référence de transaction invalide (8 à 16 caractères alphanumériques)',
    }
  }
  const payments = getFromStorage(STORAGE_KEYS.PAYMENTS, paymentsSeed)
  const used = payments.some(
    (p) => String(p.transactionRef || '').trim().toLowerCase() === ref.toLowerCase()
  )
  if (used) {
    return { valid: false, reason: 'Référence déjà utilisée par un autre paiement' }
  }
  return { valid: true }
}

export const paymentService = {
  ...base,

  async create(payload) {
    if (payload.method === 'mobile_money') {
      const check = await validateMobileMoney(payload)
      if (!check.valid) throw new Error(check.reason)
    }
    const items = await base.getAll()
    const reference =
      payload.reference || nextReference(items)
    const created = await base.create({
      ...payload,
      type: payload.type || 'ecolage',
      reference,
      transactionRef: payload.method === 'mobile_money' ? String(payload.transactionRef || '').trim() : null,
      operator: payload.method === 'mobile_money' ? payload.operator : null,
      phone: payload.method === 'mobile_money' ? payload.phone : null,
      reconciled: false,
    })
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

  /**
   * Paiement initié par le parent (mobile money) : la transaction reste
   * « en attente » tant que l'administration ne l'a pas réconciliée.
   */
  async initiatePayment(payload) {
    if (payload.method !== 'mobile_money') {
      throw new Error('Le paiement en ligne utilise le Mobile Money')
    }
    const check = await validateMobileMoney(payload)
    if (!check.valid) throw new Error(check.reason)
    const created = await this.create({
      ...payload,
      status: 'en_attente',
    })
    notificationService.add({
      title: 'Paiement à valider',
      message: `${created.reference} — ${Number(created.amount || 0).toLocaleString('fr-FR')} Ar (mobile money)`,
      role: 'admin',
      link: '/admin/ecolage',
      type: 'payment',
      channels: ['inapp'],
    })
    return created
  },

  async getPendingReconciliation() {
    const payments = await base.getAll()
    return payments.filter(
      (p) => p.status === 'en_attente' && p.method === 'mobile_money' && p.transactionRef
    )
  },

  /**
   * Réconciliation automatique simulée : contrôle les paiements mobile money
   * en attente (référence valide + non dupliquée) puis les passe « payé ».
   */
  async reconcileAll() {
    await simulateDelay(800)
    const payments = await base.getAll()
    const pending = payments.filter(
      (p) => p.status === 'en_attente' && p.method === 'mobile_money' && p.transactionRef
    )
    const reconciled = []
    const failed = []

    for (const p of pending) {
      const ref = String(p.transactionRef).trim().toLowerCase()
      const duplicated = payments.some(
        (other) =>
          other.id !== p.id &&
          other.status === 'payé' &&
          String(other.transactionRef || '').trim().toLowerCase() === ref
      )
      if (!isValidTransactionRef(p.transactionRef) || duplicated) {
        failed.push(p)
        continue
      }
      p.status = 'payé'
      p.reconciled = true
      p.reconciledAt = new Date().toISOString()
      p.reconciledBy = 'auto'
      reconciled.push(p)
    }

    if (reconciled.length) {
      saveToStorage(STORAGE_KEYS.PAYMENTS, payments)
      for (const p of reconciled) {
        notificationService.add({
          title: 'Paiement réconcilié',
          message: `${p.reference} confirmé (${p.transactionRef})`,
          role: 'admin',
          link: '/admin/ecolage',
          type: 'payment',
          channels: ['inapp'],
        })
        notificationService.add({
          title: 'Paiement confirmé',
          message: `${p.reference} — ${Number(p.amount || 0).toLocaleString('fr-FR')} Ar`,
          role: 'parent',
          studentIds: p.studentId ? [p.studentId] : undefined,
          link: '/parent/dashboard',
          type: 'payment',
        })
      }
    }
    return { reconciled: reconciled.length, failed: failed.length, items: reconciled }
  },

  /**
   * Relances automatiques : envoie un email/SMS aux parents des élèves dont
   * des échéances sont en retard, journalisé dans les communications.
   */
  async sendOverdueReminders() {
    await simulateDelay(600)
    const payments = await base.getAll()
    const overdue = payments.filter(
      (p) => p.status !== 'payé' && p.date < today()
    )
    const byStudent = {}
    for (const p of overdue) {
      if (!p.studentId) continue
      byStudent[p.studentId] = (byStudent[p.studentId] || []).concat(p)
    }
    const studentIds = Object.keys(byStudent)

    const sent = []
    for (const [studentId, items] of Object.entries(byStudent)) {
      const total = items.reduce((sum, p) => sum + Number(p.amount || 0), 0)
      const recipients = await deliveryService.resolveRecipients({
        role: 'parent',
        studentIds: [studentId],
      })
      for (const recipient of recipients) {
        const subject = 'Rappel de paiement — écolage en retard'
        const body =
          `Bonjour,\n\n${items.length} échéance(s) de scolarité ${items[0]?.periodLabel || ''} sont en retard.\n` +
          `Montant restant dû : ${total.toLocaleString('fr-FR')} Ar.\n` +
          `Merci de régulariser votre situation.\n\nÉcole Privée EduFlow`
        if (recipient.email) {
          sent.push(await deliveryService.send({ channel: 'email', to: recipient.email, subject, body }))
        }
        if (recipient.phone) {
          sent.push(await deliveryService.send({ channel: 'sms', to: recipient.phone, subject: '', body }))
        }
      }
    }

    if (studentIds.length) {
      notificationService.add({
        title: 'Relances envoyées',
        message: `${sent.length} relance(s) envoyée(s) pour ${studentIds.length} élève(s) en retard`,
        role: 'admin',
        link: '/admin/ecolage',
        type: 'payment',
        channels: ['inapp'],
      })
    }
    return { students: studentIds.length, messages: sent.length }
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
