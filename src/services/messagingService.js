import { httpClient } from '@/services/api'

export const messagingService = {
  async getUserById(userId) {
    try {
      return await httpClient.get(`/users/${userId}`)
    } catch {
      return null
    }
  },

  async getConversationsForUser(userId) {
    return httpClient.get(`/messaging/conversations/${userId}`)
  },

  async getMessages(conversationId) {
    return httpClient.get(`/messaging/conversations/${conversationId}/messages`)
  },

  async sendMessage({ conversationId, senderId, senderRole, body }) {
    return httpClient.post('/messaging/messages', {
      conversationId, senderId, senderRole, body,
    })
  },

  async deleteMessage(messageId, requesterId) {
    return httpClient.del(`/messaging/messages/${messageId}?requesterId=${requesterId}`)
  },

  async deleteConversation(conversationId, requesterId) {
    return httpClient.del(`/messaging/conversations/${conversationId}?requesterId=${requesterId}`)
  },

  async getOrCreateConversation({ participantIds, participantRoles, studentId, subject }) {
    return httpClient.post('/messaging/conversations', {
      participantIds, participantRoles, studentId, subject,
    })
  },

  async getTeacherContactsForParent(studentIds = []) {
    // Need parent user's id — fetch from session
    const session = JSON.parse(localStorage.getItem('eduflow_session') || '{}')
    return httpClient.get(`/messaging/teacher-contacts/parent/${session.userId}`)
  },

  async getTeacherContactForStudent(studentId) {
    return httpClient.get(`/messaging/teacher-contacts/student/${studentId}`)
  },

  async getParentContactsForTeacher(teacherId) {
    return httpClient.get(`/messaging/parent-contacts/teacher/${teacherId}`)
  },
}