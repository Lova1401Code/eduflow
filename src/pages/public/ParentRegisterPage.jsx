import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { KeyRound, Users } from 'lucide-react'
import { toast } from 'sonner'
import { parentService } from '@/services/parentService'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { PageHero } from '@/components/public/PageHero'

const inputCls = 'h-11 rounded-2xl border-cream-deep bg-white focus-visible:ring-sun'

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
      <PageHero
        eyebrow="Espace parents"
        title="Inscription parent"
        description="Créez votre compte pour suivre les notes, bulletins, absences et devoirs de votre enfant."
        divider="text-cream"
      />

      <section className="bg-cream pb-20 pt-4">
        <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-[2.5rem] bg-white p-8 shadow-md ring-1 ring-ink/5">
            <h2 className="font-display text-2xl font-semibold text-ink">Créer votre compte</h2>
            <p className="mt-1.5 text-sm text-ink-soft">
              Renseignez le code de liaison fourni par l&apos;établissement (visible sur la fiche élève).
            </p>
            <form onSubmit={handleSubmit} className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label className="text-ink">Prénom *</Label>
                <Input required className={inputCls} value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label className="text-ink">Nom *</Label>
                <Input required className={inputCls} value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label className="text-ink">Email (identifiant de connexion) *</Label>
                <Input type="email" required className={inputCls} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label className="text-ink">Téléphone</Label>
                <Input className={inputCls} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label className="text-ink">Code de liaison de l&apos;enfant *</Label>
                <div className="relative">
                  <KeyRound className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-sun" />
                  <Input
                    required
                    placeholder="Ex. EF26-4F7K2Q"
                    className={`pl-10 font-mono uppercase ${inputCls}`}
                    value={form.linkCode}
                    onChange={(e) => setForm({ ...form, linkCode: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-ink">Mot de passe *</Label>
                <Input type="password" required minLength={6} className={inputCls} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label className="text-ink">Confirmer le mot de passe *</Label>
                <Input type="password" required minLength={6} className={inputCls} value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} />
              </div>
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-sun text-sm font-semibold text-white shadow-lg shadow-sun/25 transition-colors hover:bg-sun-dark disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Users className="h-4 w-4" />
                  {submitting ? 'Création...' : 'Créer mon compte'}
                </button>
              </div>
              <p className="text-center text-sm text-ink-soft sm:col-span-2">
                Déjà un compte ?{' '}
                <Link to="/login" className="font-semibold text-sun hover:underline">
                  Se connecter
                </Link>
              </p>
            </form>
          </div>
        </div>
      </section>
    </div>
  )
}
