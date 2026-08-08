import { useEffect, useState } from 'react'
import { Download, FileText } from 'lucide-react'
import { toast } from 'sonner'
import { publicService } from '@/services/publicService'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { formatDate } from '@/utils/format'
import { CtaEnroll } from '@/components/public/CtaEnroll'
import { EXAMS } from '@/utils/constants'
import { printDocument } from '@/utils/print'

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

  if (loading || !data) return <LoadingSpinner className="min-h-[50vh]" />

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

  return (
    <div>
      <section className="bg-gradient-to-br from-indigo-600 to-violet-700 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Badge className="mb-3 bg-white/20 text-white hover:bg-white/20">
            Inscriptions {data.status}
          </Badge>
          <h1 className="text-4xl font-bold">{data.title}</h1>
          <p className="mt-3 max-w-2xl text-indigo-100">{data.subtitle}</p>
          <Button variant="secondary" className="mt-6 gap-2" onClick={handleDownload}>
            <Download className="h-4 w-4" /> Télécharger la fiche d&apos;inscription
          </Button>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Conditions d&apos;inscription</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {data.conditions.map((c) => (
                  <li key={c} className="flex gap-2">
                    <span className="text-primary">•</span> {c}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Documents nécessaires</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {data.documents.map((d) => (
                  <li key={d} className="flex gap-2">
                    <FileText className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> {d}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Frais d&apos;inscription</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="divide-y divide-border">
                {data.fees.map((f) => (
                  <li key={f.label} className="flex items-center justify-between py-3 text-sm">
                    <span>{f.label}</span>
                    <span className="font-semibold">{f.amount}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Calendrier des admissions</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {data.calendar.map((c) => (
                  <li key={c.label} className="flex items-center justify-between text-sm">
                    <span>{c.label}</span>
                    <span className="text-muted-foreground">{formatDate(c.date)}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
        <p className="mt-8 text-sm text-muted-foreground">{data.contactNote}</p>
      </section>

      <section className="mx-auto max-w-3xl px-4 pb-16 sm:px-6 lg:px-8">
        <Card>
          <CardHeader>
            <CardTitle>Demande d&apos;inscription en ligne</CardTitle>
          </CardHeader>
          <CardContent>
            {submitted ? (
              <div className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700">
                Votre demande d&apos;inscription a bien été enregistrée. Elle est en attente de validation par
                la direction pédagogique — vous serez contacté pour la suite du dossier.
              </div>
            ) : (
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
                  <Label>Genre</Label>
                  <Select value={form.gender} onValueChange={(v) => setForm({ ...form, gender: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="M">Garçon</SelectItem>
                      <SelectItem value="F">Fille</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Date de naissance *</Label>
                  <Input type="date" required value={form.birthDate} onChange={(e) => setForm({ ...form, birthDate: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Téléphone</Label>
                  <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Email *</Label>
                  <Input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label>Responsable légal</Label>
                  <Input value={form.parentName} onChange={(e) => setForm({ ...form, parentName: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Niveau demandé</Label>
                  <Input placeholder="Ex. CM2, 6ème, 3ème, Terminale..." value={form.levelRequested} onChange={(e) => setForm({ ...form, levelRequested: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Examen visé</Label>
                  <Select value={form.exam} onValueChange={(v) => setForm({ ...form, exam: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {EXAMS.map((e) => (
                        <SelectItem key={e} value={e}>{e}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="sm:col-span-2">
                  <Button type="submit" disabled={submitting}>
                    {submitting ? 'Envoi...' : 'Envoyer la demande'}
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      </section>

      <CtaEnroll title="Prêt à rejoindre EduFlow ?" subtitle="Contactez le secrétariat pour déposer votre dossier." />
    </div>
  )
}
