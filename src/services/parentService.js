import parentsSeed from '@/mock/parents.json'
import { createCrudService, STORAGE_KEYS } from '@/services/api'
import { userService } from '@/services/userService'
import { studentService } from '@/services/studentService'

const base = createCrudService(STORAGE_KEYS.PARENTS, parentsSeed)

export const parentService = {
  ...base,

  async create(payload) {
    const { createLogin = true, ...data } = payload
    const parent = await base.create(data)

    if (createLogin) {
      try {
        const account = await userService.createAccount({
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          role: 'parent',
          phone: data.phone,
          avatar: data.photo,
          studentIds: data.studentIds || [],
        })
        await base.update(parent.id, { userId: account.id })
        return { ...parent, userId: account.id }
      } catch (err) {
        if (!/déjà/.test(err.message)) throw err
      }
    }
    return parent
  },

  async update(id, payload) {
    const updated = await base.update(id, payload)
    const parent = { ...updated, ...payload }

    if (parent.userId) {
      await userService.updateAccount(parent.userId, {
        firstName: parent.firstName,
        lastName: parent.lastName,
        email: parent.email,
        phone: parent.phone,
        avatar: parent.photo,
        studentIds: parent.studentIds || [],
      })
    }
    return updated
  },

  async remove(id) {
    const parents = await base.getAll()
    const parent = parents.find((p) => p.id === id)
    await base.remove(id)
    if (parent?.userId) {
      await userService.removeAccount(parent.userId)
    }
    return { success: true }
  },

  async getByStudentId(studentId) {
    const parents = await base.getAll()
    return parents.filter((p) => (p.studentIds || []).includes(studentId))
  },

  async registerParent({ firstName, lastName, email, phone, password, linkCode }) {
    const normalizedEmail = String(email || '').trim().toLowerCase()
    if (!firstName || !lastName || !normalizedEmail) {
      throw new Error('Informations incomplètes')
    }
    if (String(password || '').length < 6) {
      throw new Error('Le mot de passe doit contenir au moins 6 caractères')
    }

    const student = await studentService.getByLinkCode(linkCode)
    if (!student) {
      throw new Error('Code de liaison invalide')
    }

    const parents = await base.getAll()
    const linkedBefore = parents.some((p) =>
      (p.studentIds || []).includes(student.id)
    )
    if (linkedBefore) {
      throw new Error('Cet élève est déjà lié à un compte parent')
    }

    const parent = await base.create({
      firstName,
      lastName,
      gender: '',
      email: normalizedEmail,
      phone: phone || '',
      photo:
        'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80',
      address: '',
      occupation: '',
      studentIds: [student.id],
    })

    const account = await userService.createAccount({
      firstName,
      lastName,
      email: normalizedEmail,
      password,
      role: 'parent',
      phone: phone || '',
      avatar: parent.photo,
      studentIds: [student.id],
    })
    await base.update(parent.id, { userId: account.id })

    return { ...parent, userId: account.id }
  },
}
