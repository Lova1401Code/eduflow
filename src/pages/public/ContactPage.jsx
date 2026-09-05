import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Clock, Mail, MapPin, Phone, Share2 } from 'lucide-react'
import { toast } from 'sonner'
import { publicService } from '@/services/publicService'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'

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

  if (loading || !school) return <LoadingSpinner className="min-h-[50vh]" />

  return (
    <div>
      <section className="bg-gradient-to-br from-indigo-600 to-violet-700 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold">Contact</h1>
          <p className="mt-3 text-indigo-100">Nous sommes à votre écoute</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-5">
          <div className="space-y-4 lg:col-span-2">
            <Card>
              <CardContent className="space-y-4 p-6">
                <div className="flex gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">Adresse</p>
                    <p className="text-sm text-muted-foreground">{school.address}</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Phone className="mt-0.5 h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">Téléphone</p>
                    <p className="text-sm text-muted-foreground">{school.phone}</p>
                    <p className="text-sm text-muted-foreground">{school.phoneSecondary}</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Mail className="mt-0.5 h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">Email</p>
                    <p className="text-sm text-muted-foreground">{school.email}</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Clock className="mt-0.5 h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">Horaires</p>
                    <p className="text-sm text-muted-foreground">{school.hours}</p>
                    <p className="text-sm text-muted-foreground">{school.hoursSaturday}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 pt-2">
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
                      className="inline-flex items-center gap-1.5 rounded-lg bg-muted px-3 py-2 text-xs font-medium hover:bg-accent"
                    >
                      <Share2 className="h-3.5 w-3.5" /> {s.label}
                    </a>
                  ))}
                </div>
              </CardContent>
            </Card>

            <div className="overflow-hidden rounded-xl border border-border shadow-sm">
              <iframe
                title="Carte EduFlow Antananarivo"
                src={school.mapEmbedUrl}
                className="h-56 w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>

          <Card className="lg:col-span-3">
            <CardContent className="p-6">
              <h2 className="mb-4 text-xl font-bold">Envoyez-nous un message</h2>
              <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Nom complet *</Label>
                  <Input id="name" name="name" value={form.name} onChange={handleChange} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email *</Label>
                  <Input id="email" name="email" type="email" value={form.email} onChange={handleChange} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Téléphone</Label>
                  <Input id="phone" name="phone" value={form.phone} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="subject">Sujet</Label>
                  <Input id="subject" name="subject" value={form.subject} onChange={handleChange} />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="message">Message *</Label>
                  <Textarea id="message" name="message" value={form.message} onChange={handleChange} required rows={5} />
                </div>
                <div className="sm:col-span-2">
                  <Button type="submit" disabled={submitting}>
                    {submitting ? 'Envoi...' : 'Envoyer le message'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        <Card className="mt-10">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>FAQ rapide</CardTitle>
            <Button asChild variant="outline" size="sm">
              <Link to="/faq">Voir toutes les questions</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {faq.map((item) => (
              <div key={item.id} className="rounded-xl bg-muted/50 p-4">
                <p className="font-medium">{item.question}</p>
                <p className="mt-1 text-sm text-muted-foreground">{item.answer}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>
    </div>
  )
}
