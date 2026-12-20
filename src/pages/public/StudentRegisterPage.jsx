import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { GraduationCap, KeyRound } from 'lucide-react'
import { toast } from 'sonner'
import { studentService } from '@/services/studentService'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { PageHero } from '@/components/public/PageHero'

const inputCls = 'h-11 rounded-2xl border-cream-deep bg-white focus-visible:ring-sun'

const emptyForm = {
  email: '',
  linkCode: '',
  password: '',
  confirmPassword: '',
}

export default function StudentRegisterPage() {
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
      await studentService.registerStudent(form)
      toast.success('Compte élève créé. Connectez-vous pour accéder à votre espace.')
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
        eyebrow="Espace élève"
        title="Activation du compte élève"
        description="Créez votre compte pour consulter vos notes, bulletins, absences et devoirs."
        divider="text-cream"
      />

      <section className="bg-cream pb-20 pt-4">
        <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-[2.5rem] bg-white p-8 shadow-md ring-1 ring-ink/5">
            <h2 className="font-display text-2xl font-semibold text-ink">Créer votre compte</h2>
            <p className="mt-1.5 text-sm text-ink-soft">
              Utilisez l&apos;email renseigné lors de votre inscription et le code de liaison fourni par
              l&apos;établissement (visible sur votre fiche élève).
            </p>
            <form onSubmit={handleSubmit} className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label className="text-ink">Email (celui de votre dossier d&apos;inscription) *</Label>
                <Input type="email" required className={inputCls} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label className="text-ink">Code de liaison *</Label>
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
                  <GraduationCap className="h-4 w-4" />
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
