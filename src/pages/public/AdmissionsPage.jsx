import { useEffect, useState } from 'react'
import { Download, FileText } from 'lucide-react'
import { toast } from 'sonner'
import { publicService } from '@/services/publicService'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { PageHero } from '@/components/public/PageHero'
import { CloudDivider } from '@/components/public/CloudDivider'
import { CtaEnroll } from '@/components/public/CtaEnroll'
import { formatDate } from '@/utils/format'
import { EXAMS } from '@/utils/constants'
import { printDocument } from '@/utils/print'
import { cn } from '@/utils/cn'

const inputCls = 'h-11 rounded-2xl border-cream-deep bg-white focus-visible:ring-sun'
const triggerCls = 'h-11 rounded-2xl border-cream-deep bg-white focus-visible:ring-sun'

const cardPastels = ['bg-peach', 'bg-mint', 'bg-lavender', 'bg-sky']

const emptyForm = {
  firstName: '',
  lastName: '',
  gender: 'M',
  birthDate: '',
  phone: '',
  email: '',
  parentName: '',
  levelRequested: '',
  exam: EXAMS[0],
  year: new Date().getFullYear().toString(),
}

export default function AdmissionsPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState(emptyForm)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    publicService.getAdmissions().then((d) => {
      setData(d)
      setLoading(false)
    })
  }, [])

  if (loading || !data) return <LoadingSpinner className="min-h-[50vh] bg-cream" />

  const handleDownload = () => {
    const fees = (data.fees || [])
      .map((f) => `<tr><th>${f.label}</th><td>${f.amount}</td></tr>`)
      .join('')
    const docs = (data.documents || [])
      .map((d) => `<li>${d}</li>`)
      .join('')

    const html = `
      <div class="print-header">
        <p class="republic">République de Madagascar</p>
        <p class="school">École Privée EduFlow</p>
        <p class="doc-type">Fiche d'inscription — ${data.title}</p>
      </div>
      <p class="meta">Renseignez ce formulaire et remettez-le au secrétariat avec les documents requis.</p>
      <table>
        <tr><th>Nom</th><td>……………………………………</td></tr>
        <tr><th>Prénom</th><td>……………………………………</td></tr>
        <tr><th>Date de naissance</th><td>……………………………………</td></tr>
        <tr><th>Lieu de naissance</th><td>……………………………………</td></tr>
        <tr><th>Sexe</th><td>☐ Garçon &nbsp;&nbsp; ☐ Fille</td></tr>
        <tr><th>Niveau demandé</th><td>……………………………………</td></tr>
        <tr><th>Examen visé</th><td>${EXAMS.join(' / ')}</td></tr>
        <tr><th>Établissement d'origine</th><td>……………………………………</td></tr>
        <tr><th>Responsable légal</th><td>……………………………………</td></tr>
        <tr><th>Téléphone</th><td>……………………………………</td></tr>
        <tr><th>Email</th><td>……………………………………</td></tr>
      </table>
      <h3 style="margin-top:20px;font-size:14px;font-weight:700">Documents à fournir</h3>
      <ul>${docs}</ul>
      <h3 style="margin-top:20px;font-size:14px;font-weight:700">Frais</h3>
      <table>${fees}</table>
      <div class="signatures">
        <div class="signature"><div class="signature-line">Signature du responsable légal</div></div>
        <div class="signature"><div class="signature-line">Visa du secrétariat</div></div>
      </div>
      <p class="footer-note">${data.contactNote}</p>
    `
    const printed = printDocument('Fiche d\'inscription EduFlow', html)
    if (!printed) toast.error('Fenêtre d’impression bloquée par le navigateur')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await publicService.submitAdmission(form)
      toast.success('Demande d\'inscription enregistrée')
      setSubmitted(true)
      setForm(emptyForm)
    } catch {
      toast.error('Une erreur est survenue')
    } finally {
      setSubmitting(false)
    }
  }

  const infoCards = [
    { title: "Conditions d'inscription", render: (cls) => (
      <ul className="space-y-2 text-sm">
        {data.conditions.map((c) => (
          <li key={c} className={cn('flex gap-2.5', cls)}>
            <span className="font-bold text-sun">•</span> {c}
          </li>
        ))}
      </ul>
    )},
    { title: 'Documents nécessaires', render: (cls) => (
      <ul className="space-y-2 text-sm">
        {data.documents.map((d) => (
          <li key={d} className={cn('flex gap-2.5', cls)}>
            <FileText className="mt-0.5 h-4 w-4 shrink-0 text-sun" /> {d}
          </li>
        ))}
      </ul>
    )},
    { title: "Frais d'inscription", render: () => (
      <ul className="divide-y divide-white/60">
        {data.fees.map((f) => (
          <li key={f.label} className="flex items-center justify-between py-3 text-sm">
            <span className="text-ink/80">{f.label}</span>
            <span className="font-display font-semibold text-ink">{f.amount}</span>
          </li>
        ))}
      </ul>
    )},
    { title: 'Calendrier des admissions', render: () => (
      <ul className="space-y-3">
        {data.calendar.map((c) => (
          <li key={c.label} className="flex items-center justify-between text-sm">
            <span className="text-ink/80">{c.label}</span>
            <span className="font-semibold text-ink/60">{formatDate(c.date)}</span>
          </li>
        ))}
      </ul>
    )},
  ]

  return (
    <div>
      <PageHero
        eyebrow={`Inscriptions · ${data.status}`}
        title={data.title}
        description={data.subtitle}
      >
        <button
          type="button"
          onClick={handleDownload}
          className="mt-7 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-ink shadow-sm transition-all hover:shadow-md"
        >
          <Download className="h-4 w-4 text-sun" /> Télécharger la fiche d&apos;inscription
        </button>
      </PageHero>

      <section className="bg-white pb-16 pt-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-2">
            {infoCards.map((card, i) => (
              <div
                key={card.title}
                className={cn('rounded-[2.25rem] p-7 shadow-sm', cardPastels[i])}
              >
                <h2 className="mb-4 font-display text-xl font-semibold text-ink">{card.title}</h2>
                {card.render('text-ink/80')}
              </div>
            ))}
          </div>
          <p className="mt-8 inline-flex items-center gap-2 rounded-full bg-cream px-5 py-2.5 text-sm text-ink-soft shadow-sm">
            ℹ️ {data.contactNote}
          </p>
        </div>
      </section>

      <div className="bg-white">
        <CloudDivider className="text-cream" />
      </div>

      <section className="bg-cream pb-20">
        <div className="mx-auto max-w-3xl px-4 pt-4 sm:px-6 lg:px-8">
          <div className="rounded-[2.5rem] bg-white p-8 shadow-md ring-1 ring-ink/5">
            <h2 className="mb-6 font-display text-2xl font-semibold text-ink">
              Demande d&apos;inscription en ligne
            </h2>
            {submitted ? (
              <div className="rounded-[1.5rem] bg-mint p-5 text-sm font-medium text-lagoon">
                Votre demande d&apos;inscription a bien été enregistrée. Elle est en attente de validation par
                la direction pédagogique — vous serez contacté pour la suite du dossier.
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label className="text-ink">Prénom *</Label>
                  <Input required className={inputCls} value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label className="text-ink">Nom *</Label>
                  <Input required className={inputCls} value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label className="text-ink">Genre</Label>
                  <Select value={form.gender} onValueChange={(v) => setForm({ ...form, gender: v })}>
                    <SelectTrigger className={triggerCls}><SelectValue /></SelectTrigger>
                    <SelectContent className="rounded-2xl border-0 bg-white p-2 shadow-lg">
                      <SelectItem value="M" className="rounded-xl">Garçon</SelectItem>
                      <SelectItem value="F" className="rounded-xl">Fille</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-ink">Date de naissance *</Label>
                  <Input type="date" required className={inputCls} value={form.birthDate} onChange={(e) => setForm({ ...form, birthDate: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label className="text-ink">Téléphone</Label>
                  <Input className={inputCls} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label className="text-ink">Email *</Label>
                  <Input type="email" required className={inputCls} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label className="text-ink">Responsable légal</Label>
                  <Input className={inputCls} value={form.parentName} onChange={(e) => setForm({ ...form, parentName: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label className="text-ink">Niveau demandé</Label>
                  <Input placeholder="Ex. CM2, 6ème, 3ème, Terminale..." className={inputCls} value={form.levelRequested} onChange={(e) => setForm({ ...form, levelRequested: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label className="text-ink">Examen visé</Label>
                  <Select value={form.exam} onValueChange={(v) => setForm({ ...form, exam: v })}>
                    <SelectTrigger className={triggerCls}><SelectValue /></SelectTrigger>
                    <SelectContent className="rounded-2xl border-0 bg-white p-2 shadow-lg">
                      {EXAMS.map((e) => (
                        <SelectItem key={e} value={e} className="rounded-xl">{e}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-sun px-8 text-sm font-semibold text-white shadow-lg shadow-sun/25 transition-colors hover:bg-sun-dark disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                  >
                    {submitting ? 'Envoi...' : 'Envoyer la demande'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      <CtaEnroll title="Prêt à rejoindre EduFlow ?" subtitle="Contactez le secrétariat pour déposer votre dossier." />
    </div>
  )
}
