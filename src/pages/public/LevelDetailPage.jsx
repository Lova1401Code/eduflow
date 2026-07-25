import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Check } from 'lucide-react'
import { publicService } from '@/services/publicService'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'

export default function LevelDetailPage() {
  const { slug } = useParams()
  const [level, setLevel] = useState(null)
  const [series, setSeries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    Promise.all([
      publicService.getLevelBySlug(slug),
      slug === 'lycee' ? publicService.getSeries() : Promise.resolve([]),
    ])
      .then(([lvl, ser]) => {
        setLevel(lvl)
        setSeries(ser)
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [slug])

  if (loading) return <LoadingSpinner className="min-h-[50vh]" />
  if (error || !level) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <p className="text-muted-foreground">{error || 'Cycle introuvable'}</p>
        <Button asChild className="mt-4" variant="outline">
          <Link to="/enseignements">Retour</Link>
        </Button>
      </div>
    )
  }

  return (
    <div>
      <section className="relative overflow-hidden py-20">
        <img src={level.image} alt={level.name} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-slate-950/70" />
        <div className="relative mx-auto max-w-7xl px-4 text-white sm:px-6 lg:px-8">
          <Button asChild variant="ghost" className="mb-4 -ml-2 text-white hover:bg-white/10 hover:text-white">
            <Link to="/enseignements">
              <ArrowLeft className="h-4 w-4" /> Nos enseignements
            </Link>
          </Button>
          <h1 className="text-4xl font-bold">{level.name}</h1>
          <p className="mt-3 max-w-2xl text-indigo-100">{level.summary}</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <p className="max-w-3xl text-lg leading-relaxed text-muted-foreground">{level.description}</p>

        <h2 className="mb-6 mt-12 text-2xl font-bold">Classes</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {level.classes.map((c) => (
            <Card key={c.code} className="border-0 shadow-sm">
              <CardContent className="p-5">
                <p className="text-lg font-bold text-primary">{c.code}</p>
                <p className="font-medium">{c.name}</p>
                <p className="text-sm text-muted-foreground">{c.age}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <h2 className="mb-6 mt-12 text-2xl font-bold">Points forts</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {level.highlights.map((h) => (
            <li key={h} className="flex items-start gap-2 rounded-xl bg-muted/60 px-4 py-3 text-sm">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              {h}
            </li>
          ))}
        </ul>

        {slug === 'lycee' && series.length > 0 && (
          <>
            <h2 className="mb-6 mt-12 text-2xl font-bold">Nos séries</h2>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {series.map((s) => (
                <Link
                  key={s.id}
                  to={`/enseignements/lycee/${s.slug}`}
                  className="group overflow-hidden rounded-xl border border-border bg-white shadow-sm transition hover:shadow-md"
                >
                  <img src={s.image} alt={s.name} className="h-40 w-full object-cover" />
                  <div className="p-5">
                    <p className="text-sm font-medium text-primary">{s.code}</p>
                    <h3 className="text-lg font-bold group-hover:text-primary">{s.name}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{s.subtitle}</p>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}

        <div className="mt-12">
          <Button asChild>
            <Link to="/inscriptions">S&apos;inscrire à ce cycle</Link>
          </Button>
        </div>
      </section>
    </div>
  )
}
