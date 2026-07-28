import { useCallback, useEffect, useState } from 'react'
import { MessageSquarePlus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/hooks/useAuth'
import { messagingService } from '@/services/messagingService'
import { PageHeader } from '@/components/common/PageHeader'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { Button } from '@/components/ui/button'
import { ConversationList } from '@/components/messaging/ConversationList'
import { MessageThread } from '@/components/messaging/MessageThread'
import { MessageComposer } from '@/components/messaging/MessageComposer'
import { NewConversationDialog } from '@/components/messaging/NewConversationDialog'
import { ROLES } from '@/utils/constants'

export default function MessagesPage() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [conversations, setConversations] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [messages, setMessages] = useState([])
  const [loadingMessages, setLoadingMessages] = useState(false)
  const [contacts, setContacts] = useState([])
  const [dialogOpen, setDialogOpen] = useState(false)
  const [messageToDelete, setMessageToDelete] = useState(null)
  const [conversationToDelete, setConversationToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const canStart = user?.role === ROLES.PARENT || user?.role === ROLES.STUDENT || user?.role === ROLES.TEACHER

  const loadConversations = useCallback(async () => {
    if (!user?.userId) {
      setLoading(false)
      return
    }
    const list = await messagingService.getConversationsForUser(user.userId)
    setConversations(list)
    setLoading(false)
    return list
  }, [user])

  useEffect(() => {
    loadConversations().then((list) => {
      if (list?.length) setSelectedId((prev) => prev || list[0]?.id)
    })
  }, [loadConversations])

  useEffect(() => {
    async function loadContacts() {
      if (!user) return
      if (user.role === ROLES.PARENT) {
        const list = await messagingService.getTeacherContactsForParent(
          user.studentIds || []
        )
        setContacts(list)
      } else if (user.role === ROLES.STUDENT && user.studentId) {
        const contact = await messagingService.getTeacherContactForStudent(
          user.studentId
        )
        setContacts(contact ? [contact] : [])
      } else if (user.role === ROLES.TEACHER && user.teacherId) {
        const list = await messagingService.getParentContactsForTeacher(
          user.teacherId
        )
        setContacts(list)
      } else {
        setContacts([])
      }
    }
    loadContacts()
  }, [user])

  useEffect(() => {
    if (!selectedId) {
      setMessages([])
      return
    }
    let cancelled = false
    setLoadingMessages(true)
    messagingService.getMessages(selectedId).then((list) => {
      if (!cancelled) {
        setMessages(list)
        setLoadingMessages(false)
      }
    })
    return () => {
      cancelled = true
    }
  }, [selectedId])

  const selectedConversation = conversations.find((c) => c.id === selectedId)

  const handleSend = async (body) => {
    if (!selectedId || !user) return
    try {
      const msg = await messagingService.sendMessage({
        conversationId: selectedId,
        senderId: user.userId,
        senderRole: user.role,
        body,
      })
      setMessages((prev) => [...prev, msg])
      await loadConversations()
    } catch (err) {
      toast.error(err.message || 'Envoi impossible')
    }
  }

  const handleCreate = async ({ contactUserId, studentId, subject }) => {
    try {
      const otherRole = user.role === ROLES.TEACHER ? ROLES.PARENT : ROLES.TEACHER
      const conversation = await messagingService.getOrCreateConversation({
        participantIds: [user.userId, contactUserId],
        participantRoles: [user.role, otherRole],
        studentId,
        subject,
      })
      const list = await loadConversations()
      setSelectedId(conversation.id)
      if (list && !list.some((c) => c.id === conversation.id)) {
        setConversations((prev) => {
          const updated = [conversation, ...prev]
          updated.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))
          return updated
        })
      }
      toast.success('Discussion ouverte')
    } catch (err) {
      toast.error(err.message || 'Création impossible')
    }
  }

  const handleConfirmDeleteMessage = async () => {
    if (!messageToDelete || !user) return
    setDeleting(true)
    try {
      await messagingService.deleteMessage(messageToDelete.id, user.userId)
      setMessages((prev) => prev.filter((m) => m.id !== messageToDelete.id))
      setMessageToDelete(null)
      await loadConversations()
      toast.success('Message supprimé')
    } catch (err) {
      toast.error(err.message || 'Suppression impossible')
    } finally {
      setDeleting(false)
    }
  }

  const handleConfirmDeleteConversation = async () => {
    if (!conversationToDelete || !user) return
    setDeleting(true)
    try {
      const id = conversationToDelete.id
      await messagingService.deleteConversation(id, user.userId)
      setConversationToDelete(null)
      setMessages([])
      setSelectedId((prev) => (prev === id ? null : prev))
      const list = await loadConversations()
      setSelectedId((prev) => {
        if (prev) return prev
        return list?.[0]?.id || null
      })
      toast.success('Discussion supprimée')
    } catch (err) {
      toast.error(err.message || 'Suppression impossible')
    } finally {
      setDeleting(false)
    }
  }

  if (loading) return <LoadingSpinner />

  return (
    <div>
      <PageHeader
        title="Messages"
        description="Échanges avec l'équipe pédagogique"
        actions={
          canStart ? (
            <Button
              type="button"
              className="gap-2"
              onClick={() => setDialogOpen(true)}
              disabled={!contacts.length}
            >
              <MessageSquarePlus className="h-4 w-4" />
              Nouvelle discussion
            </Button>
          ) : null
        }
      />

      <div className="grid min-h-[520px] overflow-hidden rounded-xl border border-border bg-white shadow-sm lg:grid-cols-[320px_1fr]">
        <aside className="border-b border-border lg:border-b-0 lg:border-r">
          <ConversationList
            conversations={conversations}
            selectedId={selectedId}
            currentUserId={user?.userId}
            onSelect={(conv) => setSelectedId(conv.id)}
            onDelete={(conv) => setConversationToDelete(conv)}
          />
        </aside>

        <section className="flex min-h-[420px] flex-col">
          {selectedConversation ? (
            <>
              <div className="flex items-start justify-between gap-2 border-b border-border px-4 py-3">
                <div className="min-w-0">
                  <h2 className="font-semibold text-slate-900">
                    {selectedConversation.subject}
                  </h2>
                  {selectedConversation.otherParticipant && (
                    <p className="text-xs text-muted-foreground">
                      Avec {selectedConversation.otherParticipant.name}
                    </p>
                  )}
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="shrink-0 text-muted-foreground hover:text-destructive"
                  aria-label="Supprimer la discussion"
                  onClick={() => setConversationToDelete(selectedConversation)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              {loadingMessages ? (
                <LoadingSpinner className="flex-1" />
              ) : (
                <MessageThread
                  messages={messages}
                  currentUserId={user?.userId}
                  onDelete={setMessageToDelete}
                />
              )}
              <MessageComposer onSend={handleSend} disabled={!selectedId} />
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center p-6 text-sm text-muted-foreground">
              Sélectionnez une conversation
              {canStart ? ' ou démarrez-en une nouvelle.' : '.'}
            </div>
          )}
        </section>
      </div>

      {canStart && (
        <NewConversationDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          contacts={contacts}
          onCreate={handleCreate}
          mode={
            user?.role === ROLES.TEACHER
              ? 'teacher'
              : user?.role === ROLES.PARENT
                ? 'parent'
                : 'student'
          }
        />
      )}

      <ConfirmDialog
        open={Boolean(messageToDelete)}
        onOpenChange={(open) => {
          if (!open) setMessageToDelete(null)
        }}
        title="Supprimer ce message ?"
        description="Cette action est irréversible. Seuls vos messages peuvent être supprimés."
        confirmLabel="Supprimer"
        loading={deleting}
        onConfirm={handleConfirmDeleteMessage}
      />

      <ConfirmDialog
        open={Boolean(conversationToDelete)}
        onOpenChange={(open) => {
          if (!open) setConversationToDelete(null)
        }}
        title="Supprimer cette discussion ?"
        description="Tous les messages de cette conversation seront définitivement supprimés."
        confirmLabel="Supprimer la discussion"
        loading={deleting}
        onConfirm={handleConfirmDeleteConversation}
      />
    </div>
  )
}
