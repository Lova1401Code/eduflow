import { useEffect, useState } from 'react'
import { Clock } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'

function fmt(seconds) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

const IDLE_WARNING = 60
const SESSION_WARNING = 300

export function SessionCountdown() {
  const { user, idleSecondsLeft, sessionSecondsLeft } = useAuth()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!user) {
      setVisible(false)
      return
    }
    const warn = idleSecondsLeft <= IDLE_WARNING || sessionSecondsLeft <= SESSION_WARNING
    setVisible(warn)
  }, [user, idleSecondsLeft, sessionSecondsLeft])

  if (!user || !visible) return null

  const isIdle = idleSecondsLeft <= IDLE_WARNING

  return (
    <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800 shadow-lg">
      <Clock className="h-4 w-4" />
      {isIdle
        ? `Déconnexion dans ${fmt(idleSecondsLeft)} (inactivité)`
        : `Session expire dans ${fmt(sessionSecondsLeft)}`}
    </div>
  )
}