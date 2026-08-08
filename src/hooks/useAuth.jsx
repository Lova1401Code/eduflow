import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { authService } from '@/services/authService'
import { IDLE_TIMEOUT_MS, isSessionExpired } from '@/utils/session'

const AuthContext = createContext(null)

const COUNTDOWN_STEP_MS = 1000

function secondsLeft(expiresAt) {
  return Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000))
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.getSession())
  const [loading, setLoading] = useState(false)
  const [idleSecondsLeft, setIdleSecondsLeft] = useState(() =>
    Math.floor(IDLE_TIMEOUT_MS / 1000)
  )
  const [sessionSecondsLeft, setSessionSecondsLeft] = useState(() =>
    user ? secondsLeft(user.expiresAt) : 0
  )
  const lastActivityRef = useRef(Date.now())

  // Déconnexion si la session a expiré (durée totale).
  useEffect(() => {
    if (!user) return
    const timer = setInterval(() => {
      const left = secondsLeft(user.expiresAt)
      setSessionSecondsLeft(left)
      if (isSessionExpired(user)) {
        authService.logout()
        setUser(null)
      }
    }, COUNTDOWN_STEP_MS)
    return () => clearInterval(timer)
  }, [user])

  // Déconnexion automatique après inactivité + compte à rebours.
  useEffect(() => {
    if (!user) return

    const idleTimer = setInterval(() => {
      const idleMs = Date.now() - lastActivityRef.current
      const left = Math.max(0, Math.ceil((IDLE_TIMEOUT_MS - idleMs) / 1000))
      setIdleSecondsLeft(left)
      if (idleMs >= IDLE_TIMEOUT_MS) {
        authService.logout()
        setUser(null)
      }
    }, COUNTDOWN_STEP_MS)

    const onActivity = () => {
      lastActivityRef.current = Date.now()
      setIdleSecondsLeft(Math.floor(IDLE_TIMEOUT_MS / 1000))
    }
    const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart']
    events.forEach((e) => window.addEventListener(e, onActivity, { passive: true }))

    return () => {
      clearInterval(idleTimer)
      events.forEach((e) => window.removeEventListener(e, onActivity))
    }
  }, [user])

  const login = useCallback(async (email, password) => {
    setLoading(true)
    try {
      const result = await authService.login(email, password)
      lastActivityRef.current = Date.now()
      setIdleSecondsLeft(Math.floor(IDLE_TIMEOUT_MS / 1000))
      setSessionSecondsLeft(secondsLeft(result.session.expiresAt))
      setUser(result.session)
      return result
    } finally {
      setLoading(false)
    }
  }, [])

  const logout = useCallback(() => {
    authService.logout()
    setUser(null)
  }, [])

  const updateProfile = useCallback(async (updates) => {
    setLoading(true)
    try {
      const session = await authService.updateProfile(updates)
      setUser(session)
      return session
    } finally {
      setLoading(false)
    }
  }, [])

  const changePassword = useCallback(async (currentPassword, newPassword) => {
    setLoading(true)
    try {
      const result = await authService.changePassword(currentPassword, newPassword)
      setUser(authService.getSession())
      return result
    } finally {
      setLoading(false)
    }
  }, [])

  const requestPasswordReset = useCallback(async (email) => {
    setLoading(true)
    try {
      return await authService.requestPasswordReset(email)
    } finally {
      setLoading(false)
    }
  }, [])

  const resetPassword = useCallback(async (email, code, newPassword) => {
    setLoading(true)
    try {
      return await authService.resetPassword(email, code, newPassword)
    } finally {
      setLoading(false)
    }
  }, [])

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      loading,
      login,
      logout,
      updateProfile,
      changePassword,
      requestPasswordReset,
      resetPassword,
      idleSecondsLeft,
      sessionSecondsLeft,
    }),
    [
      user,
      loading,
      login,
      logout,
      updateProfile,
      changePassword,
      requestPasswordReset,
      resetPassword,
      idleSecondsLeft,
      sessionSecondsLeft,
    ]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}