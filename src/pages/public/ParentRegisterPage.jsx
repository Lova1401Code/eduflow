import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { KeyRound, Users } from 'lucide-react'
import { toast } from 'sonner'
import { parentService } from '@/services/parentService'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const emptyForm = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  linkCode: '',
  password: '',
  confirmPassword: '',
}

export default function ParentRegisterPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState(emptyForm)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password !== form.confirmPassword) {
      toast.error('Les mots de passe ne correspondent pas')
      return
    }
    setSubmitting(true)
    try {
      await parentService.registerParent(form)
      toast.success('Compte parent créé. Connectez-vous pour accéder à l\'espace.')
      navigate('/login')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <section className="bg-gradient-to-br from-indigo-600 to-violet-700 py-16 text-white">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <Badge className="mb-3 bg-white/20 text-white hover:bg-white/20">
            <Users className="mr-1 h-3.5 w-3.5" /> Espace parents
          </Badge>
          <h1 className="text-4xl font-bold">Inscription parent</h1>
          <p className="mt-3 text-indigo-100">
            Créez votre compte pour suivre les notes, bulletins, absences et devoirs de votre enfant.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:px-8">
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle>Créer votre compte</CardTitle>
            <CardDescription>
              Renseignez le code de liaison fourni par l&apos;établissement (visible sur la fiche élève).
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Prénom *</Label>
                <Input required value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Nom *</Label>
                <Input required value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Email (identifiant de connexion) *</Label>
                <Input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Téléphone</Label>
                <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label>Code de liaison de l&apos;enfant *</Label>
                <div className="relative">
                  <KeyRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    required
                    placeholder="Ex. EF26-4F7K2Q"
                    className="pl-9 font-mono uppercase"
                    value={form.linkCode}
                    onChange={(e) => setForm({ ...form, linkCode: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Mot de passe *</Label>
                <Input type="password" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Confirmer le mot de passe *</Label>
                <Input type="password" required minLength={6} value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} />
              </div>
              <div className="sm:col-span-2">
                <Button type="submit" disabled={submitting} className="w-full">
                  {submitting ? 'Création...' : 'Créer mon compte'}
                </Button>
              </div>
              <p className="text-center text-sm text-muted-foreground sm:col-span-2">
                Déjà un compte ?{' '}
                <Link to="/login" className="text-primary hover:underline">
                  Se connecter
                </Link>
              </p>
            </form>
          </CardContent>
        </Card>
      </section>
    </div>
  )
}
