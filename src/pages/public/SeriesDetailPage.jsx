import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Check } from 'lucide-react'
import { publicService } from '@/services/publicService'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { PageHero } from '@/components/public/PageHero'
import { cn } from '@/utils/cn'

const cardPastels = [
  { soft: 'bg-peach', text: 'text-ink/80' },
  { soft: 'bg-mint', text: 'text-ink/80' },
  { soft: 'bg-lavender', text: 'text-ink/80' },
  { soft: 'bg-sky', text: 'text-ink/80' },
]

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

  if (loading) return <LoadingSpinner className="min-h-[50vh] bg-cream" />
  if (error || !data) {
    return (
      <div className="bg-cream py-20">
        <div className="mx-auto max-w-md rounded-[2.5rem] bg-white px-8 py-12 text-center shadow-md">
          <p className="text-ink-soft">{error || 'Série introuvable'}</p>
          <Link
            to="/enseignements/lycee"
            className="mt-6 inline-flex items-center rounded-full bg-sun px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-sun-dark"
          >
            Retour au lycée
          </Link>
        </div>
      </div>
    )
  }

  const cards = [
    { label: 'Objectifs', body: data.objectives },
    { label: 'Profil conseillé', body: data.recommendedProfile },
  ]

  return (
    <div>
      <PageHero
        eyebrow={`Série ${data.code}`}
        title={data.name}
        description={data.subtitle}
        image={data.image}
        imageAlt={data.name}
        backTo="/enseignements/lycee"
        backLabel="Lycée"
      />

      <section className="bg-white pb-20 pt-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-2">
            {cards.map((card, i) => (
              <div
                key={card.label}
                className={cn('rounded-[2.25rem] p-7 shadow-md', cardPastels[i].soft)}
              >
                <h2 className="font-display text-xl font-semibold text-ink">{card.label}</h2>
                <p className="mt-3 leading-relaxed">{card.body}</p>
              </div>
            ))}
            <div className="rounded-[2.25rem] bg-cream p-7 shadow-sm">
              <h2 className="font-display text-xl font-semibold text-ink">Matières principales</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {data.mainSubjects.map((s) => (
                  <span
                    key={s}
                    className="rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-ink shadow-sm"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
            <div className="rounded-[2.25rem] bg-cream p-7 shadow-sm">
              <h2 className="font-display text-xl font-semibold text-ink">Débouchés</h2>
              <ul className="mt-4 space-y-2">
                {data.outlets.map((o) => (
                  <li key={o} className="flex items-start gap-2.5 text-ink/80">
                    <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-mint">
                      <Check className="h-3 w-3 text-lagoon" />
                    </span>
                    {o}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <Link
            to="/inscriptions"
            className="mt-10 inline-flex items-center rounded-full bg-sun px-8 py-4 text-base font-semibold text-white shadow-lg shadow-sun/25 transition-colors hover:bg-sun-dark"
          >
            S&apos;inscrire en série {data.code}
          </Link>
        </div>
      </section>
    </div>
  )
}
