import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, BookOpen, GraduationCap, School } from 'lucide-react'
import { publicService } from '@/services/publicService'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { PageHero } from '@/components/public/PageHero'
import { cn } from '@/utils/cn'

const icons = { BookOpen, School, GraduationCap }
const pastels = [
  { soft: 'bg-peach', icon: 'text-sun', chip: 'bg-white text-sun' },
  { soft: 'bg-mint', icon: 'text-lagoon', chip: 'bg-white text-lagoon' },
  { soft: 'bg-lavender', icon: 'text-royal', chip: 'bg-white text-royal' },
]

export default function TeachingsPage() {
  const [levels, setLevels] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    publicService.getLevels().then((data) => {
      setLevels(data)
      setLoading(false)
    })
  }, [])

  if (loading) return <LoadingSpinner className="min-h-[50vh] bg-cream" />

  return (
    <div>
      <PageHero
        eyebrow="Enseignements"
        title="Nos enseignements"
        description="Un parcours scolaire complet du primaire au lycée, adapté au système éducatif malgache."
      />

      <section className="bg-white pb-20 pt-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="space-y-8">
            {levels.map((level, i) => {
              const Icon = icons[level.icon] || School
              const pastel = pastels[i % pastels.length]
              return (
                <motion.div
                  key={level.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className={cn(
                    'flex flex-col items-center gap-7 rounded-[2.5rem] p-6 md:flex-row md:p-8 lg:gap-10',
                    pastel.soft
                  )}
                >
                  <img
                    src={level.image}
                    alt={level.name}
                    className={cn(
                      'h-56 w-full shrink-0 rounded-[2rem] object-cover shadow-md md:w-80 lg:h-full',
                      i % 2 === 1 && 'md:order-2'
                    )}
                  />
                  <div className={cn('flex-1', i % 2 === 1 && 'md:text-right')}>
                    <div
                      className={cn(
                        'mb-3 flex h-14 w-14 items-center justify-center rounded-2xl shadow-md',
                        i % 2 === 1 ? 'md:ml-auto' : '',
                        pastel.chip
                      )}
                    >
                      <Icon className="h-6 w-6" />
                    </div>
                    <h2 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
                      {level.name}
                    </h2>
                    <p className="mt-3 leading-relaxed text-ink/70">{level.description}</p>
                    <div className={cn('mt-4 flex flex-wrap gap-2', i % 2 === 1 && 'md:justify-end')}>
                      {level.classes.map((c) => (
                        <span
                          key={c.code}
                          className="rounded-full bg-white px-3 py-1 text-xs font-bold text-ink shadow-sm"
                        >
                          {c.code}
                        </span>
                      ))}
                    </div>
                    <Link
                      to={`/enseignements/${level.slug}`}
                      className="mt-6 inline-flex items-center gap-2 rounded-full bg-sun px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-sun/25 transition-colors hover:bg-sun-dark"
                    >
                      Voir le détail <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>
    </div>
  )
}
