import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, KeyRound, MailCheck } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function ForgotPasswordPage() {
  const { requestPasswordReset, loading } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [demoCode, setDemoCode] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const result = await requestPasswordReset(email)
      setSent(true)
      if (result?.code) setDemoCode(result.code)
      toast.success('Code de réinitialisation envoyé')
    } catch (err) {
      toast.error(err.message || 'Erreur lors de l’envoi du code')
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
      <Card className="border-0 shadow-xl shadow-indigo-100/50">
        <CardHeader>
          <CardTitle className="text-2xl">Mot de passe oublié</CardTitle>
          <CardDescription>
            {sent
              ? 'Un code de réinitialisation a été envoyé.'
              : 'Saisissez votre email : nous vous envoyons un code de réinitialisation.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {sent ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3 rounded-xl bg-muted/70 p-4">
                <MailCheck className="h-6 w-6 shrink-0 text-primary" />
                <p className="text-sm text-muted-foreground">
                  Un email a été envoyé à <span className="font-medium text-foreground">{email}</span>.
                  Il contient un code à 6 chiffres valable 15 minutes.
                </p>
              </div>

              {demoCode && (
                <div className="rounded-xl border border-dashed border-primary/40 bg-primary/5 p-4 text-center">
                  <p className="mb-1 text-xs text-muted-foreground">
                    Mode démo — code simulé (voir aussi le journal des communications admin)
                  </p>
                  <p className="font-mono text-3xl font-bold tracking-widest text-primary">{demoCode}</p>
                </div>
              )}

              <Button className="w-full gap-2" onClick={() => navigate('/reinitialiser-mot-de-passe', { state: { email } })}>
                <KeyRound className="h-4 w-4" />
                Saisir le code
              </Button>
            </div>
          ) : (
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
                  placeholder="vous@exemple.com"
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Envoi...' : 'Envoyer le code'}
              </Button>
            </form>
          )}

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