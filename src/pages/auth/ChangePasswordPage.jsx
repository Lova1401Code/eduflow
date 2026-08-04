import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { KeyRound } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { DASHBOARD_PATHS } from '@/utils/constants'

export default function ChangePasswordPage() {
  const { user, changePassword, loading } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ current: '', next: '', confirm: '' })

  if (!user) {
    return <Navigate to="/login" replace />
  }
  if (!user.mustChangePassword) {
    return <Navigate to={DASHBOARD_PATHS[user.role] || '/'} replace />
  }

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
      await changePassword(form.current, form.next)
      toast.success('Mot de passe modifié')
      navigate(DASHBOARD_PATHS[user.role] || '/', { replace: true })
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <div className="w-full max-w-md">
      <Card className="border-0 shadow-xl shadow-indigo-100/50">
        <CardHeader>
          <CardTitle className="text-2xl">Mot de passe temporaire</CardTitle>
          <CardDescription>
            Vous utilisez un mot de passe temporaire. Choisissez-en un nouveau pour continuer.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Mot de passe actuel (temporaire)</Label>
              <Input
                type="password"
                required
                value={form.current}
                onChange={(e) => setForm({ ...form, current: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Nouveau mot de passe</Label>
              <Input
                type="password"
                required
                minLength={6}
                value={form.next}
                onChange={(e) => setForm({ ...form, next: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Confirmer</Label>
              <Input
                type="password"
                required
                minLength={6}
                value={form.confirm}
                onChange={(e) => setForm({ ...form, confirm: e.target.value })}
              />
            </div>
            <Button type="submit" className="w-full gap-2" disabled={loading}>
              <KeyRound className="h-4 w-4" />
              {loading ? 'Modification...' : 'Changer le mot de passe'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
