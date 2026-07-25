import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { publicService } from '@/services/publicService'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'

export default function SeriesDetailPage() {
  const { serie } = useParams()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    publicService
      .getSerieBySlug(serie)
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [serie])

  if (loading) return <LoadingSpinner className="min-h-[50vh]" />
  if (error || !data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <p className="text-muted-foreground">{error || 'Série introuvable'}</p>
        <Button asChild className="mt-4" variant="outline">
          <Link to="/enseignements/lycee">Retour au lycée</Link>
        </Button>
      </div>
    )
  }

  return (
    <div>
      <section className="relative overflow-hidden py-20">
        <img src={data.image} alt={data.name} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-slate-950/70" />
        <div className="relative mx-auto max-w-7xl px-4 text-white sm:px-6 lg:px-8">
          <Button asChild variant="ghost" className="mb-4 -ml-2 text-white hover:bg-white/10 hover:text-white">
            <Link to="/enseignements/lycee">
              <ArrowLeft className="h-4 w-4" /> Lycée
            </Link>
          </Button>
          <Badge className="mb-3 bg-white/20 text-white hover:bg-white/20">{data.code}</Badge>
          <h1 className="text-4xl font-bold">{data.name}</h1>
          <p className="mt-2 text-lg text-indigo-100">{data.subtitle}</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Objectifs</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">{data.objectives}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Profil conseillé</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">{data.recommendedProfile}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Matières principales</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {data.mainSubjects.map((s) => (
                  <Badge key={s} variant="secondary">{s}</Badge>
                ))}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Débouchés</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="list-inside list-disc space-y-1 text-muted-foreground">
                {data.outlets.map((o) => (
                  <li key={o}>{o}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
        <Button asChild className="mt-8">
          <Link to="/inscriptions">S&apos;inscrire en série {data.code}</Link>
        </Button>
      </section>
    </div>
  )
}
