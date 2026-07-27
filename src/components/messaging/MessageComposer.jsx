import { useState } from 'react'
import { Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'

export function MessageComposer({ onSend, disabled }) {
  const [body, setBody] = useState('')
  const [sending, setSending] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    const text = body.trim()
    if (!text || sending) return
    setSending(true)
    try {
      await onSend(text)
      setBody('')
    } finally {
      setSending(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-end gap-2 border-t border-border bg-white p-3"
    >
      <Textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Écrire un message..."
        className="min-h-[44px] resize-none"
        rows={2}
        disabled={disabled || sending}
      />
      <Button
        type="submit"
        size="icon"
        disabled={disabled || sending || !body.trim()}
        aria-label="Envoyer"
      >
        <Send className="h-4 w-4" />
      </Button>
    </form>
  )
}
