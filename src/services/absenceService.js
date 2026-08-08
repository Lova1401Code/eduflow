import absencesSeed from '@/mock/absences.json'
import { createCrudService, STORAGE_KEYS, saveToStorage } from '@/services/api'
import { notificationService } from '@/services/notificationService'
import { ABSENCE_STATUS_LABELS, JUSTIFICATION_STATUSES } from '@/utils/constants'

const base = createCrudService(STORAGE_KEYS.ABSENCES, absencesSeed)

export const MAX_ATTACHMENT_BYTES = 1024 * 1024 // 1 Mo (limite localStorage)

const ATTACHMENT_TYPES = ['application/pdf', 'image/png', 'image/jpeg']

/**
 * Valide une pièce jointe de justification (certificat médical…).
 */
export function validateAttachment(file) {
  if (!file) return { valid: false, reason: 'Aucun fichier sélectionné' }
  if (!ATTACHMENT_TYPES.includes(file.type)) {
    return { valid: false, reason: 'Format non supporté (PDF, PNG ou JPG uniquement)' }
  }
  if (file.size > MAX_ATTACHMENT_BYTES) {
    return { valid: false, reason: 'Fichier trop volumineux (1 Mo maximum)' }
  }
  return { valid: true }
}

export const absenceService = {
  ...base,

  async getByStudentId(studentId) {
    const absences = await base.getAll()
    return absences
      .filter((a) => a.studentId === studentId)
      .sort((a, b) => b.date.localeCompare(a.date))
  },

  async getByStudentIds(studentIds = []) {
    const absences = await base.getAll()
    if (!studentIds.length) return []
    return absences
      .filter((a) => studentIds.includes(a.studentId))
      .sort((a, b) => b.date.localeCompare(a.date))
  },

  async getByClassAndDate(classId, date) {
    const absences = await base.getAll()
    return absences
      .filter((a) => a.classId === classId && a.date === date)
      .sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''))
  },

  async getByTeacherId(teacherId) {
    const absences = await base.getAll()
    return absences
      .filter((a) => a.teacherId === teacherId)
      .sort((a, b) => b.date.localeCompare(a.date))
  },

  async getByClassIds(classIds = []) {
    const absences = await base.getAll()
    if (!classIds.length) return []
    return absences
      .filter((a) => classIds.includes(a.classId))
      .sort((a, b) => b.date.localeCompare(a.date))
  },

  async bulkCreate(records = []) {
    const absences = await base.getAll()
    const now = new Date().toISOString()
    const newRecords = records.map((r) => ({
      id: `abs-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      ...r,
      createdAt: r.createdAt || now,
    }))
    const updated = [...newRecords, ...absences]
    saveToStorage(STORAGE_KEYS.ABSENCES, updated)

    const studentIds = [...new Set(newRecords.map((r) => r.studentId).filter(Boolean))]
    const count = newRecords.length
    notificationService.add({
      title: 'Absences enregistrées',
      message: `${count} absence(s) relevée(s)`,
      role: 'admin',
      link: '/admin/absences',
      type: 'absence',
      channels: ['inapp'],
    })
    if (studentIds.length) {
      const label = newRecords[0] ? ABSENCE_STATUS_LABELS[newRecords[0].status] || 'absence' : 'absence'
      notificationService.add({
        title: `Absence : ${label}`,
        message: `Le ${newRecords[0].date || ''}`.trim(),
        role: 'parent',
        studentIds,
        link: '/parent/absences',
        type: 'absence',
      })
    }
    return newRecords
  },

  async updateJustification(id, { justified, justification }) {
    const updated = await base.update(id, {
      justified: Boolean(justified),
      justification: justification || null,
      justificationStatus: justified ? JUSTIFICATION_STATUSES.APPROVED : JUSTIFICATION_STATUSES.REFUSED,
    })
    const studentId = updated.studentId
    notificationService.add({
      title: justified ? 'Absence justifiée' : 'Justification refusée',
      message: justification || (justified ? 'Votre justification a été acceptée.' : 'Votre justification a été refusée.'),
      role: 'parent',
      studentIds: studentId ? [studentId] : undefined,
      link: '/parent/absences',
      type: 'absence',
    })
    return updated
  },

  async submitJustification(id, { justification, attachment, attachmentName }) {
    const text = String(justification || '').trim()
    if (!text) throw new Error('Motif de justification requis')
    const updated = await base.update(id, {
      justification: text,
      justificationStatus: JUSTIFICATION_STATUSES.PENDING,
      attachment: attachment || null,
      attachmentName: attachmentName || null,
    })
    notificationService.add({
      title: 'Justification à valider',
      message: updated.attachment ? 'Nouvelle justification d\'absence avec pièce jointe' : 'Nouvelle justification d\'absence',
      role: 'admin',
      link: '/admin/absences',
      type: 'absence',
    })
    return updated
  },

  async getPendingJustifications() {
    const absences = await base.getAll()
    return absences
      .filter((a) => a.justificationStatus === JUSTIFICATION_STATUSES.PENDING)
      .sort((a, b) => String(b.date).localeCompare(String(a.date)))
  },

  async getStats(filters = {}) {
    const absences = await base.getAll()
    let filtered = absences

    if (filters.classId) {
      filtered = filtered.filter((a) => a.classId === filters.classId)
    }
    if (filters.subjectId) {
      filtered = filtered.filter((a) => a.subjectId === filters.subjectId)
    }
    if (filters.teacherId) {
      filtered = filtered.filter((a) => a.teacherId === filters.teacherId)
    }
    if (filters.startDate) {
      filtered = filtered.filter((a) => a.date >= filters.startDate)
    }
    if (filters.endDate) {
      filtered = filtered.filter((a) => a.date <= filters.endDate)
    }

    const total = filtered.length
    const byStatus = {
      absent: filtered.filter((a) => a.status === 'absent').length,
      retard: filtered.filter((a) => a.status === 'retard').length,
      absent_journee: filtered.filter((a) => a.status === 'absent_journee').length,
    }
    const justified = filtered.filter((a) => a.justified).length
    const unjustified = total - justified

    const byClass = {}
    for (const a of filtered) {
      byClass[a.classId] = (byClass[a.classId] || 0) + 1
    }

    const bySubject = {}
    for (const a of filtered) {
      bySubject[a.subjectId] = (bySubject[a.subjectId] || 0) + 1
    }

    return { total, byStatus, justified, unjustified, byClass, bySubject }
  },
}
