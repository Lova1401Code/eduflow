import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { publicService } from '@/services/publicService'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { PageHero } from '@/components/public/PageHero'
import { FilterPills } from '@/components/public/FilterPills'
import { formatDate } from '@/utils/format'

const CATEGORIES = [
  'Tous',
  'Actualités',
  'Événements',
  'Communiqués',
  'Résultats',
  'Concours',
  'Sorties pédagogiques',
]

const filterItems = CATEGORIES.map((cat) => ({ value: cat, label: cat }))

export default function NewsPage() {
  const [news, setNews] = useState([])
  const [filter, setFilter] = useState('Tous')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    publicService.getNews().then((data) => {
      setNews([...data].sort((a, b) => new Date(b.date) - new Date(a.date)))
      setLoading(false)
    })
  }, [])

  const filtered = useMemo(() => {
    if (filter === 'Tous') return news
    return news.filter((n) => n.category === filter)
  }, [news, filter])

  if (loading) return <LoadingSpinner className="min-h-[50vh]" />

  return (
    <div>
      <PageHero
        eyebrow="Blog"
        title="Actualités"
        description="La vie de l'École Privée EduFlow, événements, communiqués et belle réussites."
      />

      <section className="bg-white pb-16 pt-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FilterPills items={filterItems} value={filter} onChange={setFilter} className="mb-10" />

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((article, i) => (
              <motion.div
                key={article.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
              >
                <Link
                  to={`/actualites/${article.slug}`}
                  className="group block overflow-hidden rounded-[2rem] bg-white shadow-md ring-1 ring-ink/5 transition-transform duration-300 hover:-translate-y-1"
                >
                  <img src={article.image} alt={article.title} className="h-48 w-full object-cover" />
                  <div className="p-5">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-peach px-3 py-1 text-xs font-bold text-sun">
                        {article.category}
                      </span>
                      <span className="text-xs font-medium text-ink-soft">
                        {formatDate(article.date)}
                      </span>
                    </div>
                    <h2 className="font-display text-lg font-semibold leading-snug text-ink group-hover:text-sun">
                      {article.title}
                    </h2>
                    <p className="mt-2 line-clamp-3 text-sm text-ink-soft">{article.excerpt}</p>
                    <p className="mt-3 text-xs font-semibold text-ink-soft">Par {article.author}</p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="mx-auto max-w-md rounded-[2rem] bg-cream px-6 py-12 text-center shadow-sm">
              <p className="font-display text-lg text-ink">Aucun article dans cette catégorie</p>
              <p className="mt-2 text-sm text-ink-soft">Essayez une autre rubrique.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
