import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, ShieldCheck } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function ResetPasswordPage() {
  const { resetPassword, loading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const initialEmail = location.state?.email || ''
  const [form, setForm] = useState({ email: initialEmail, code: '', next: '', confirm: '' })
  const [showPassword, setShowPassword] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.next !== form.confirm) {
      toast.error('Les mots de passe ne correspondent pas')
      return
    }
    if (form.next.length < 6) {
      toast.error('Le mot de passe doit contenir au moins 6 caractères')
      return
    }
    try {
      await resetPassword(form.email, form.code, form.next)
      toast.success('Mot de passe réinitialisé. Connectez-vous.')
      navigate('/login', { replace: true })
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
      <Card className="border-0 shadow-xl shadow-indigo-100/50">
        <CardHeader>
          <CardTitle className="text-2xl">Réinitialiser le mot de passe</CardTitle>
          <CardDescription>
            Saisissez le code reçu par email et choisissez un nouveau mot de passe.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
                autoComplete="email"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="code">Code de réinitialisation</Label>
              <Input
                id="code"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                required
                inputMode="numeric"
                placeholder="6 chiffres"
                maxLength={6}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="next">Nouveau mot de passe</Label>
              <Input
                id="next"
                type={showPassword ? 'text' : 'password'}
                value={form.next}
                onChange={(e) => setForm({ ...form, next: e.target.value })}
                required
                minLength={6}
                autoComplete="new-password"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm">Confirmer le mot de passe</Label>
              <Input
                id="confirm"
                type={showPassword ? 'text' : 'password'}
                value={form.confirm}
                onChange={(e) => setForm({ ...form, confirm: e.target.value })}
                required
                minLength={6}
                autoComplete="new-password"
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              <input
                type="checkbox"
                checked={showPassword}
                onChange={(e) => setShowPassword(e.target.checked)}
                className="h-3.5 w-3.5"
              />
              Afficher les mots de passe
            </label>

            <Button type="submit" className="w-full gap-2" disabled={loading}>
              <ShieldCheck className="h-4 w-4" />
              {loading ? 'Réinitialisation...' : 'Réinitialiser'}
            </Button>
          </form>

          <p className="mt-4 text-center text-sm text-muted-foreground">
            <Link to="/login" className="inline-flex items-center gap-1 text-primary hover:underline">
              <ArrowLeft className="h-3.5 w-3.5" />
              Retour à la connexion
            </Link>
          </p>
        </CardContent>
      </Card>
    </motion.div>
  )
}