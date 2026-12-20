import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Clock, Mail, MapPin, Phone, Send, Share2 } from 'lucide-react'
import { toast } from 'sonner'
import { publicService } from '@/services/publicService'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { PageHero } from '@/components/public/PageHero'
import { cn } from '@/utils/cn'

const inputCls = 'h-11 rounded-2xl border-cream-deep bg-white focus-visible:ring-sun'

const contactIcons = { MapPin, Phone, Mail, Clock }

export default function ContactPage() {
  const [school, setSchool] = useState(null)
  const [faq, setFaq] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' })
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    Promise.all([publicService.getSchool(), publicService.getFaq()]).then(([s, f]) => {
      setSchool(s)
      setFaq((f || []).slice(0, 5))
      setLoading(false)
    }).catch(() => {
      setLoading(false)
    })
  }, [])

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.message) {
      toast.error('Veuillez remplir les champs obligatoires')
      return
    }
    setSubmitting(true)
    try {
      await publicService.submitContact(form)
      toast.success('Message envoyé avec succès !')
      setForm({ name: '', email: '', phone: '', subject: '', message: '' })
    } catch {
      toast.error('Une erreur est survenue')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading || !school) return <LoadingSpinner className="min-h-[50vh] bg-cream" />

  const infoRows = [
    { icon: 'MapPin', label: 'Adresse', lines: [school.address] },
    { icon: 'Phone', label: 'Téléphone', lines: [school.phone, school.phoneSecondary] },
    { icon: 'Mail', label: 'Email', lines: [school.email] },
    { icon: 'Clock', label: 'Horaires', lines: [school.hours, school.hoursSaturday] },
  ]

  return (
    <div>
      <PageHero
        eyebrow="Parlons-en"
        title="Contact"
        description="Nous sommes à votre écoute — au secrétariat, par téléphone ou via ce formulaire."
      />

      <section className="bg-white pb-20 pt-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-5">
            <div className="space-y-4 lg:col-span-2">
              <div className="rounded-[2.25rem] bg-lagoon p-7 text-white shadow-md">
                <h2 className="mb-5 font-display text-xl font-semibold">Nous trouver</h2>
                <ul className="space-y-4">
                  {infoRows.map((row) => {
                    const Icon = contactIcons[row.icon]
                    return (
                      <li key={row.label} className="flex gap-3.5">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-butter">
                          <Icon className="h-4.5 w-4.5" />
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-white">{row.label}</p>
                          {row.lines.filter(Boolean).map((line, i) => (
                            <p key={i} className="text-sm text-white/60">{line}</p>
                          ))}
                        </div>
                      </li>
                    )
                  })}
                </ul>
                <div className="mt-6 flex flex-wrap gap-2 border-t border-white/10 pt-5">
                  {[
                    { href: school.social.facebook, label: 'Facebook' },
                    { href: school.social.instagram, label: 'Instagram' },
                    { href: school.social.youtube, label: 'YouTube' },
                    { href: school.social.linkedin, label: 'LinkedIn' },
                  ].map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-2 text-xs font-semibold transition-colors hover:bg-sun"
                    >
                      <Share2 className="h-3.5 w-3.5" /> {s.label}
                    </a>
                  ))}
                </div>
              </div>

              <div className="overflow-hidden rounded-[2rem] shadow-md ring-1 ring-ink/5">
                <iframe
                  title="Carte EduFlow Antananarivo"
                  src={school.mapEmbedUrl}
                  className="h-56 w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>

            <div className="rounded-[2.5rem] bg-white p-8 shadow-md ring-1 ring-ink/5 lg:col-span-3">
              <h2 className="font-display text-2xl font-semibold text-ink">Envoyez-nous un message</h2>
              <form onSubmit={handleSubmit} className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label className="text-ink" htmlFor="name">Nom complet *</Label>
                  <Input id="name" name="name" className={inputCls} value={form.name} onChange={handleChange} required />
                </div>
                <div className="space-y-2">
                  <Label className="text-ink" htmlFor="email">Email *</Label>
                  <Input id="email" name="email" type="email" className={inputCls} value={form.email} onChange={handleChange} required />
                </div>
                <div className="space-y-2">
                  <Label className="text-ink" htmlFor="phone">Téléphone</Label>
                  <Input id="phone" name="phone" className={inputCls} value={form.phone} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                  <Label className="text-ink" htmlFor="subject">Sujet</Label>
                  <Input id="subject" name="subject" className={inputCls} value={form.subject} onChange={handleChange} />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label className="text-ink" htmlFor="message">Message *</Label>
                  <Textarea
                    id="message"
                    name="message"
                    className="rounded-2xl border-cream-deep bg-white focus-visible:ring-sun"
                    value={form.message}
                    onChange={handleChange}
                    required
                    rows={5}
                  />
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className={cn(
                      'inline-flex h-12 items-center justify-center gap-2 rounded-full bg-sun px-8 text-sm font-semibold text-white shadow-lg shadow-sun/25 transition-colors hover:bg-sun-dark',
                      'disabled:cursor-not-allowed disabled:opacity-60'
                    )}
                  >
                    <Send className="h-4 w-4" />
                    {submitting ? 'Envoi...' : 'Envoyer le message'}
                  </button>
                </div>
              </form>
            </div>
          </div>

          <div className="mt-10 rounded-[2.5rem] bg-cream p-7 shadow-sm">
            <div className="mb-5 flex items-center justify-between gap-4">
              <h2 className="font-display text-xl font-semibold text-ink">FAQ rapide</h2>
              <Link
                to="/faq"
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-ink shadow-sm hover:shadow-md"
              >
                Voir toutes les questions
              </Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {faq.map((item) => (
                <div key={item.id} className="rounded-2xl bg-white p-4 shadow-sm">
                  <p className="font-semibold text-ink">{item.question}</p>
                  <p className="mt-1 text-sm text-ink-soft">{item.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
