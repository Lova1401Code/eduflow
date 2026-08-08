import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { GraduationCap, Eye, EyeOff, ShieldCheck, BookOpen, Users, UserRound } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { DASHBOARD_PATHS } from '@/utils/constants'

const DEMO_ACCOUNTS = [
  { role: 'Admin', email: 'admin@eduflow.com', icon: ShieldCheck },
  { role: 'Enseignant', email: 'teacher@eduflow.com', icon: BookOpen },
  { role: 'Parent', email: 'parent@eduflow.com', icon: Users },
  { role: 'Élève', email: 'student@eduflow.com', icon: UserRound },
]

export default function LoginPage() {
  const { login, isAuthenticated, user, loading } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('admin@eduflow.com')
  const [password, setPassword] = useState('123456')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [quickEmail, setQuickEmail] = useState('')

  if (isAuthenticated && user) {
    return <Navigate to={DASHBOARD_PATHS[user.role] || '/'} replace />
  }

  const handleSubmit = async (e, overrides = {}) => {
    if (e?.preventDefault) e.preventDefault()
    setError('')
    setQuickEmail('')
    try {
      const result = await login(overrides.email || email, overrides.password || password)
      toast.success('Connexion réussie')
      navigate(result.redirectTo)
    } catch (err) {
      setError(err.message || 'Erreur de connexion')
      toast.error(err.message || 'Erreur de connexion')
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
      <div className="mb-6 flex items-center justify-center gap-2 lg:hidden">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white">
          <GraduationCap className="h-5 w-5" />
        </div>
        <span className="text-xl font-bold">EduFlow</span>
      </div>

      <Card className="border-0 shadow-xl shadow-indigo-100/50">
        <CardHeader>
          <CardTitle className="text-2xl">Connexion</CardTitle>
          <CardDescription>Accédez à votre espace EduFlow</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Mot de passe</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}

            <div className="flex items-center justify-between">
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Connexion...' : 'Se connecter'}
              </Button>
            </div>
          </form>

          <div className="mt-2 text-center">
            <Link
              to="/mot-de-passe-oublie"
              className="text-sm text-primary hover:underline"
            >
              Mot de passe oublié ?
            </Link>
          </div>

          <div className="mt-6 rounded-xl bg-muted/70 p-4 text-xs text-muted-foreground">
            <p className="mb-2 font-semibold text-foreground">Accès rapide démo</p>
            <div className="mb-3 grid grid-cols-2 gap-2">
              {DEMO_ACCOUNTS.map((acc) => {
                const Icon = acc.icon
                const busy = loading && quickEmail === acc.email
                return (
                  <Button
                    key={acc.email}
                    type="button"
                    variant="outline"
                    size="sm"
                    className="justify-start gap-2 bg-white"
                    disabled={loading}
                    onClick={() => {
                      setQuickEmail(acc.email)
                      handleSubmit(null, { email: acc.email, password: '123456' })
                    }}
                  >
                    <Icon className="h-4 w-4 text-primary" />
                    {busy ? 'Connexion...' : acc.role}
                  </Button>
                )
              })}
            </div>
            <p className="mb-2 font-semibold text-foreground">Comptes de démonstration</p>
            <p>Admin : admin@eduflow.com</p>
            <p>Enseignant : teacher@eduflow.com</p>
            <p>Parent : parent@eduflow.com</p>
            <p>Élève : student@eduflow.com</p>
            <p className="mt-1">Mot de passe : 123456</p>
          </div>

          <p className="mt-4 text-center text-sm text-muted-foreground">
            <Link to="/" className="text-primary hover:underline">
              Retour au site
            </Link>
            <span className="mx-2 text-border">·</span>
            <Link to="/espace/parent/inscription" className="text-primary hover:underline">
              Créer un compte parent
            </Link>
            <span className="mx-2 text-border">·</span>
            <Link to="/espace/eleve/inscription" className="text-primary hover:underline">
              Compte élève
            </Link>
          </p>
        </CardContent>
      </Card>
    </motion.div>
  )
}
