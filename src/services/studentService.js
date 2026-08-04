import studentsSeed from '@/mock/students.json'
import { createCrudService, STORAGE_KEYS, getFromStorage, saveToStorage } from '@/services/api'
import { notificationService } from '@/services/notificationService'
import { userService } from '@/services/userService'
import { generateLinkCode } from '@/utils/academic'

const base = createCrudService(STORAGE_KEYS.STUDENTS, studentsSeed)

export const studentService = {
  ...base,

  async create(payload) {
    const created = await base.create({ ...payload, linkCode: payload.linkCode || generateLinkCode() })
    notificationService.add({
      title: 'Nouvel élève inscrit',
      message: `${created.firstName} ${created.lastName} — ${created.matricule || ''}`.trim(),
      role: 'admin',
      link: '/admin/eleves',
      type: 'student',
      channels: ['inapp'],
    })
    return created
  },

  async getByClassIds(classIds = []) {
    const students = await base.getAll()
    if (!classIds.length) return students
    return students.filter((s) => classIds.includes(s.classId))
  },

  async getByIds(ids = []) {
    const students = await this.getAll()
    if (!ids.length) return []
    const set = new Set(ids)
    return students.filter((s) => set.has(s.id))
  },

  async getAll() {
    const students = getFromStorage(STORAGE_KEYS.STUDENTS, studentsSeed)
    let changed = false
    const withCodes = students.map((s) => {
      if (s.linkCode) return s
      changed = true
      return { ...s, linkCode: generateLinkCode() }
    })
    if (changed) saveToStorage(STORAGE_KEYS.STUDENTS, withCodes)
    return withCodes
  },

  async getByLinkCode(code) {
    const students = await this.getAll()
    const normalized = String(code || '').trim().toUpperCase()
    return (
      students.find(
        (s) => (s.linkCode || '').toUpperCase() === normalized && s.status === 'actif'
      ) || null
    )
  },

  async regenerateLinkCode(id) {
    const students = await this.getAll()
    const index = students.findIndex((s) => s.id === id)
    if (index === -1) throw new Error('Élève introuvable')
    students[index] = { ...students[index], linkCode: generateLinkCode() }
    saveToStorage(STORAGE_KEYS.STUDENTS, students)
    return students[index]
  },

  async registerStudent({ email, password, linkCode }) {
    const normalizedEmail = String(email || '').trim().toLowerCase()
    if (!normalizedEmail) throw new Error('Email requis')
    if (String(password || '').length < 6) {
      throw new Error('Le mot de passe doit contenir au moins 6 caractères')
    }

    const student = await this.getByLinkCode(linkCode)
    if (!student) throw new Error('Code de liaison invalide')
    if (String(student.email || '').trim().toLowerCase() !== normalizedEmail) {
      throw new Error("L'email ne correspond pas au dossier de l'élève")
    }

    const existing = await userService.findByEmail(normalizedEmail)
    if (existing) throw new Error('Un compte existe déjà avec cet email')

    return userService.createAccount({
      firstName: student.firstName,
      lastName: student.lastName,
      email: normalizedEmail,
      password,
      role: 'student',
      phone: student.phone || '',
      avatar: student.photo,
      studentId: student.id,
      mustChangePassword: false,
    })
  },
}
