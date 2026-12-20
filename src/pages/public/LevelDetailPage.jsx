import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Check } from 'lucide-react'
import { publicService } from '@/services/publicService'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { PageHero } from '@/components/public/PageHero'
import { SectionTitle } from '@/components/public/SectionTitle'
import { cn } from '@/utils/cn'

const pastels = ['bg-peach', 'bg-mint', 'bg-lavender', 'bg-sky', 'bg-butter', 'bg-rose']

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

  if (loading) return <LoadingSpinner className="min-h-[50vh] bg-cream" />
  if (error || !level) {
    return (
      <div className="bg-cream py-20">
        <div className="mx-auto max-w-md rounded-[2.5rem] bg-white px-8 py-12 text-center shadow-md">
          <p className="text-ink-soft">{error || 'Cycle introuvable'}</p>
          <Link
            to="/enseignements"
            className="mt-6 inline-flex items-center rounded-full bg-sun px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-sun-dark"
          >
            Retour
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div>
      <PageHero
        eyebrow="Cycle d'enseignement"
        title={level.name}
        description={level.summary}
        image={level.image}
        imageAlt={level.name}
        backTo="/enseignements"
        backLabel="Nos enseignements"
      />

      <section className="bg-white pb-20 pt-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="max-w-3xl text-lg leading-relaxed text-ink/80">{level.description}</p>

          <SectionTitle eyebrow="Parcours" title="Classes" align="left" className="mt-14" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {level.classes.map((c, i) => (
              <div
                key={c.code}
                className={cn('rounded-[1.75rem] p-5 shadow-md', pastels[i % pastels.length])}
              >
                <p className="font-display text-2xl font-semibold text-ink">{c.code}</p>
                <p className="mt-1 font-semibold text-ink/80">{c.name}</p>
                <p className="mt-0.5 text-sm text-ink/60">{c.age}</p>
              </div>
            ))}
          </div>

          <SectionTitle eyebrow="Atouts" title="Points forts" align="left" className="mt-14" />
          <ul className="grid gap-3 sm:grid-cols-2">
            {level.highlights.map((h) => (
              <li
                key={h}
                className="flex items-start gap-3 rounded-2xl bg-cream px-5 py-4 text-sm font-medium text-ink shadow-sm"
              >
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sun text-white">
                  <Check className="h-3.5 w-3.5" />
                </span>
                {h}
              </li>
            ))}
          </ul>

          {slug === 'lycee' && series.length > 0 && (
            <>
              <SectionTitle eyebrow="Lycée" title="Nos séries" align="left" className="mt-14" />
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {series.map((s, i) => (
                  <Link
                    key={s.id}
                    to={`/enseignements/lycee/${s.slug}`}
                    className={cn(
                      'group overflow-hidden rounded-[2rem] p-3 shadow-md transition-transform duration-300 hover:-translate-y-1.5',
                      pastels[(i + 2) % pastels.length]
                    )}
                  >
                    <img
                      src={s.image}
                      alt={s.name}
                      className="h-40 w-full rounded-[1.6rem] object-cover"
                    />
                    <div className="p-3.5">
                      <p className="text-sm font-bold text-sun">{s.code}</p>
                      <h3 className="font-display text-lg font-semibold text-ink group-hover:text-sun">
                        {s.name}
                      </h3>
                      <p className="mt-1 text-sm text-ink/70">{s.subtitle}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </>
          )}

          <div className="mt-14">
            <Link
              to="/inscriptions"
              className="inline-flex items-center rounded-full bg-sun px-8 py-4 text-base font-semibold text-white shadow-lg shadow-sun/25 transition-colors hover:bg-sun-dark"
            >
              S&apos;inscrire à ce cycle
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
