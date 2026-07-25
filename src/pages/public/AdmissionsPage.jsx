import { useEffect, useState } from 'react'
import { Download, FileText } from 'lucide-react'
import { toast } from 'sonner'
import { publicService } from '@/services/publicService'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { formatDate } from '@/utils/format'
import { CtaEnroll } from '@/components/public/CtaEnroll'

export default function AdmissionsPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    publicService.getAdmissions().then((d) => {
      setData(d)
      setLoading(false)
    })
  }, [])

  if (loading || !data) return <LoadingSpinner className="min-h-[50vh]" />

  const handleDownload = () => {
    toast.info('Téléchargement simulé — fiche d\'inscription')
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

      <CtaEnroll title="Prêt à rejoindre EduFlow ?" subtitle="Contactez le secrétariat pour déposer votre dossier." />
    </div>
  )
}
