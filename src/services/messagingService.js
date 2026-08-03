import conversationsSeed from '@/mock/conversations.json'
import messagesSeed from '@/mock/messages.json'
import usersSeed from '@/mock/users.json'
import {
  generateId,
  getFromStorage,
  saveToStorage,
  simulateDelay,
  STORAGE_KEYS,
} from '@/services/api'
import { classService } from '@/services/classService'
import { studentService } from '@/services/studentService'
import { notificationService } from '@/services/notificationService'

function getUsers() {
  return getFromStorage(STORAGE_KEYS.USERS, usersSeed)
}

function getConversations() {
  return getFromStorage(STORAGE_KEYS.CONVERSATIONS, conversationsSeed)
}

function getMessages() {
  return getFromStorage(STORAGE_KEYS.MESSAGES, messagesSeed)
}

function sortConversations(list) {
  return [...list].sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))
}

export const messagingService = {
  async getUserById(userId) {
    await simulateDelay(100)
    return getUsers().find((u) => u.id === userId) || null
  },

  async getConversationsForUser(userId) {
    await simulateDelay(300)
    const conversations = getConversations().filter((c) =>
      (c.participantIds || []).includes(userId)
    )
    const messages = getMessages()
    const users = getUsers()

    return sortConversations(conversations).map((conv) => {
      const convMessages = messages
        .filter((m) => m.conversationId === conv.id)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
      const last = convMessages[convMessages.length - 1]
      const otherId = (conv.participantIds || []).find((id) => id !== userId)
      const other = users.find((u) => u.id === otherId)
      return {
        ...conv,
        lastMessage: last?.body || '',
        lastMessageAt: last?.createdAt || conv.updatedAt,
        otherParticipant: other
          ? { id: other.id, name: other.name, role: other.role, avatar: other.avatar }
          : null,
      }
    })
  },

  async getMessages(conversationId) {
    await simulateDelay(250)
    return getMessages()
      .filter((m) => m.conversationId === conversationId)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
  },

  async sendMessage({ conversationId, senderId, senderRole, body }) {
    await simulateDelay(350)
    const text = String(body || '').trim()
    if (!text) throw new Error('Message vide')

    const messages = getMessages()
    const message = {
      id: generateId(),
      conversationId,
      senderId,
      senderRole,
      body: text,
      createdAt: new Date().toISOString(),
    }
    messages.push(message)
    saveToStorage(STORAGE_KEYS.MESSAGES, messages)

    const conversations = getConversations()
    const index = conversations.findIndex((c) => c.id === conversationId)
    if (index !== -1) {
      conversations[index] = {
        ...conversations[index],
        updatedAt: message.createdAt,
      }
      saveToStorage(STORAGE_KEYS.CONVERSATIONS, conversations)
    }

    const users = getUsers()
    const sender = users.find((u) => u.id === senderId)
    const otherId = (conversations[index]?.participantIds || []).find((id) => id !== senderId)
    const other = users.find((u) => u.id === otherId)
    if (other) {
      const roleLink = {
        super_admin: '/admin/messages',
        admin: '/admin/messages',
        teacher: '/teacher/messages',
        parent: '/parent/messages',
        student: '/student/messages',
      }
      notificationService.add({
        title: 'Nouveau message',
        message: `${sender?.name || "Un membre de l'établissement"} vous a écrit`,
        role: other.role,
        studentIds: other.role === 'parent' ? other.studentIds : undefined,
        link: roleLink[other.role] || '/',
        type: 'message',
      })
    }

    return message
  },

  async deleteMessage(messageId, requesterId) {
    await simulateDelay(300)
    const messages = getMessages()
    const index = messages.findIndex((m) => m.id === messageId)
    if (index === -1) throw new Error('Message introuvable')

    const message = messages[index]
    if (message.senderId !== requesterId) {
      throw new Error('Vous ne pouvez supprimer que vos propres messages')
    }

    const conversationId = message.conversationId
    messages.splice(index, 1)
    saveToStorage(STORAGE_KEYS.MESSAGES, messages)

    const remaining = messages
      .filter((m) => m.conversationId === conversationId)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    const last = remaining[remaining.length - 1]

    const conversations = getConversations()
    const convIndex = conversations.findIndex((c) => c.id === conversationId)
    if (convIndex !== -1) {
      conversations[convIndex] = {
        ...conversations[convIndex],
        updatedAt: last?.createdAt || conversations[convIndex].updatedAt,
      }
      saveToStorage(STORAGE_KEYS.CONVERSATIONS, conversations)
    }

    return { success: true, conversationId }
  },

  async deleteConversation(conversationId, requesterId) {
    await simulateDelay(350)
    const conversations = getConversations()
    const index = conversations.findIndex((c) => c.id === conversationId)
    if (index === -1) throw new Error('Discussion introuvable')

    const conversation = conversations[index]
    if (!(conversation.participantIds || []).includes(requesterId)) {
      throw new Error('Vous ne participez pas à cette discussion')
    }

    conversations.splice(index, 1)
    saveToStorage(STORAGE_KEYS.CONVERSATIONS, conversations)

    const messages = getMessages().filter((m) => m.conversationId !== conversationId)
    saveToStorage(STORAGE_KEYS.MESSAGES, messages)

    return { success: true }
  },

  async getOrCreateConversation({
    participantIds,
    participantRoles,
    studentId = null,
    subject,
  }) {
    await simulateDelay(350)
    const conversations = getConversations()
    const sortedIds = [...participantIds].sort()

    const existing = conversations.find((c) => {
      const samePeople =
        [...(c.participantIds || [])].sort().join(',') === sortedIds.join(',')
      const sameStudent = (c.studentId || null) === (studentId || null)
      const sameSubject = (c.subject || '') === (subject || '')
      return samePeople && sameStudent && sameSubject
    })

    if (existing) return existing

    const conversation = {
      id: generateId(),
      participantIds,
      participantRoles,
      studentId,
      subject: subject || 'Nouvelle discussion',
      updatedAt: new Date().toISOString(),
    }
    conversations.unshift(conversation)
    saveToStorage(STORAGE_KEYS.CONVERSATIONS, conversations)
    return conversation
  },

  /** Contacts enseignants disponibles pour un parent (enseignants des classes des enfants). */
  async getTeacherContactsForParent(studentIds = []) {
    await simulateDelay(300)
    const children = await studentService.getByIds(studentIds)
    const teacherIds = [
      ...new Set(
        (
          await Promise.all(
            children.map(async (child) => {
              try {
                const klass = await classService.getById(child.classId)
                return klass.teacherId
              } catch {
                return null
              }
            })
          )
        ).filter(Boolean)
      ),
    ]

    const users = getUsers()
    const contacts = []

    for (const teacherId of teacherIds) {
      const user = users.find((u) => u.teacherId === teacherId && u.role === 'teacher')
      if (!user) continue

      const childLinks = []
      for (const child of children) {
        try {
          const klass = await classService.getById(child.classId)
          if (klass.teacherId === teacherId) {
            childLinks.push({
              studentId: child.id,
              studentName: `${child.firstName} ${child.lastName}`,
              className: klass.name,
            })
          }
        } catch {
          // skip
        }
      }

      if (!childLinks.length) continue
      contacts.push({
        userId: user.id,
        name: user.name,
        teacherId,
        children: childLinks,
      })
    }

    return contacts
  },

  /** Contact enseignant principal pour un élève. */
  async getTeacherContactForStudent(studentId) {
    await simulateDelay(250)
    if (!studentId) return null
    const student = await studentService.getById(studentId)
    const klass = await classService.getById(student.classId)
    if (!klass.teacherId) return null
    const users = getUsers()
    const user = users.find((u) => u.teacherId === klass.teacherId && u.role === 'teacher')
    if (!user) return null
    return {
      userId: user.id,
      name: user.name,
      teacherId: klass.teacherId,
      children: [
        {
          studentId: student.id,
          studentName: `${student.firstName} ${student.lastName}`,
          className: klass.name,
        },
      ],
    }
  },

  /** Contacts parents disponibles pour un enseignant (parents des élèves de ses classes). */
  async getParentContactsForTeacher(teacherId) {
    await simulateDelay(300)
    if (!teacherId) return []

    const classes = await classService.getByTeacherId(teacherId)
    if (!classes.length) return []

    const classIds = classes.map((c) => c.id)
    const students = await studentService.getByClassIds(classIds)
    const users = getUsers()

    const classMap = Object.fromEntries(classes.map((c) => [c.id, c.name]))

    const parentUserMap = new Map()
    for (const user of users) {
      if (user.role !== 'parent' || !user.studentIds?.length) continue
      for (const sid of user.studentIds) {
        parentUserMap.set(sid, user)
      }
    }

    const contactsMap = new Map()
    for (const student of students) {
      const parent = parentUserMap.get(student.id)
      if (!parent) continue

      if (!contactsMap.has(parent.id)) {
        contactsMap.set(parent.id, {
          userId: parent.id,
          name: parent.name,
          children: [],
        })
      }

      const contact = contactsMap.get(parent.id)
      const alreadyLinked = contact.children.some((c) => c.studentId === student.id)
      if (!alreadyLinked) {
        contact.children.push({
          studentId: student.id,
          studentName: `${student.firstName} ${student.lastName}`,
          className: classMap[student.classId] || student.classId,
        })
      }
    }

    return [...contactsMap.values()]
  },
}
