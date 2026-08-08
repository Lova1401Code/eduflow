import { createCrudService, getFromStorage, saveToStorage, simulateDelay, generateId } from '@/services/api'
import admissionRequestsSeed from '@/mock/admission-requests.json'
import { ADMISSION_STATUSES, ADMISSION_STATUS_LABELS } from '@/utils/constants'
import { STORAGE_KEYS } from '@/utils/storage'
import { notificationService } from '@/services/notificationService'
import { deliveryService } from '@/services/deliveryService'

const base = createCrudService(STORAGE_KEYS.ADMISSION_REQUESTS, admissionRequestsSeed)

export const admissionService = {
  ...base,

  async apply(payload) {
    await simulateDelay(700)
    const requests = getFromStorage(STORAGE_KEYS.ADMISSION_REQUESTS, admissionRequestsSeed)
    const request = {
      id: generateId(),
      createdAt: new Date().toISOString(),
      status: ADMISSION_STATUSES.PENDING,
      ...payload,
    }
    requests.unshift(request)
    saveToStorage(STORAGE_KEYS.ADMISSION_REQUESTS, requests)
    notificationService.add({
      title: 'Nouvelle demande d\'inscription',
      message: `${request.firstName} ${request.lastName} — ${request.exam} ${request.year}`,
      role: 'admin',
      link: '/admin/admissions',
      type: 'admission',
    })
    return request
  },

  async setStatus(id, status) {
    await simulateDelay(300)
    const requests = getFromStorage(STORAGE_KEYS.ADMISSION_REQUESTS, admissionRequestsSeed)
    const index = requests.findIndex((r) => r.id === id)
    if (index === -1) throw new Error('Candidature introuvable')
    requests[index] = { ...requests[index], status, updatedAt: new Date().toISOString() }
    saveToStorage(STORAGE_KEYS.ADMISSION_REQUESTS, requests)
    notificationService.add({
      title: `Candidature ${ADMISSION_STATUS_LABELS[status].toLowerCase()}`,
      message: `${requests[index].firstName} ${requests[index].lastName} — ${requests[index].exam} ${requests[index].year}`,
      role: 'admin',
      link: '/admin/admissions',
      type: 'admission',
    })

    const request = requests[index]
    if (status === ADMISSION_STATUSES.ADMITTED) {
      const subject = 'Inscription confirmée — École Privée EduFlow'
      const body =
        `Bonjour ${request.firstName} ${request.lastName},\n\n` +
        `Félicitations ! Votre candidature (${request.exam} ${request.year}) a été acceptée.\n` +
        `Pour finaliser votre inscription, présentez-vous au secrétariat avec les documents requis.\n\n` +
        `École Privée EduFlow`
      if (request.email) {
        await deliveryService.send({ channel: 'email', to: request.email, subject, body })
      }
      if (request.phone) {
        await deliveryService.send({ channel: 'sms', to: request.phone, subject: '', body })
      }
    } else if (status === ADMISSION_STATUSES.REFUSED) {
      const subject = 'Réponse à votre candidature — EduFlow'
      const body =
        `Bonjour ${request.firstName} ${request.lastName},\n\n` +
        `Nous vous remercions de l'intérêt porté à notre établissement. ` +
        `Après examen, votre candidature n'a pas été retenue pour cette session.\n\nÉcole Privée EduFlow`
      if (request.email) {
        await deliveryService.send({ channel: 'email', to: request.email, subject, body })
      }
    }

    return requests[index]
  },

  async getAdmittedByExam(exam, year) {
    await simulateDelay(250)
    const requests = getFromStorage(STORAGE_KEYS.ADMISSION_REQUESTS, admissionRequestsSeed)
    return requests.filter(
      (r) => r.status === ADMISSION_STATUSES.ADMITTED && r.exam === exam && r.year === String(year)
    )
  },
}
