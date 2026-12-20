import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { publicService } from '@/services/publicService'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { PageHero } from '@/components/public/PageHero'
import { cn } from '@/utils/cn'

const pastels = ['bg-peach', 'bg-mint', 'bg-lavender', 'bg-sky', 'bg-butter', 'bg-rose']

export default function SchoolLifePage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    publicService.getSchoolLife().then((d) => {
      setData(d)
      setLoading(false)
    })
  }, [])

  if (loading || !data) return <LoadingSpinner className="min-h-[50vh] bg-cream" />

  return (
    <div>
      <PageHero
        eyebrow="Le quotidien"
        title="Vie scolaire"
        description={data.intro}
      />

      <section className="bg-white pb-20 pt-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {data.sections.map((section, i) => (
              <motion.div
                key={section.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.04 }}
              >
                <div
                  className={cn(
                    'group h-full overflow-hidden rounded-[2.25rem] p-3 shadow-md transition-transform duration-300 hover:-translate-y-1.5',
                    pastels[i % pastels.length]
                  )}
                >
                  <img
                    src={section.image}
                    alt={section.title}
                    className="h-40 w-full rounded-[1.6rem] object-cover"
                  />
                  <div className="p-3.5">
                    <h2 className="font-display text-lg font-semibold text-ink">{section.title}</h2>
                    <p className="mt-1.5 text-sm text-ink/70">{section.description}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
