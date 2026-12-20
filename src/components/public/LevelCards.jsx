import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, BookOpen, GraduationCap, School } from 'lucide-react'
import { SectionTitle } from '@/components/public/SectionTitle'
import { cn } from '@/utils/cn'

const icons = { BookOpen, School, GraduationCap }
const pastels = [
  { soft: 'bg-peach', icon: 'text-sun' },
  { soft: 'bg-mint', icon: 'text-lagoon' },
  { soft: 'bg-lavender', icon: 'text-royal' },
]

export function LevelCards({ levels = [] }) {
  return (
    <section className="bg-white pb-16 pt-4 lg:pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow="Nos Programmes"
          title="Nos enseignements"
          subtitle="Du primaire au lycée, un parcours cohérent et ambitieux pour chaque élève"
        />
        <div className="grid gap-6 md:grid-cols-3">
          {levels.map((level, i) => {
            const Icon = icons[level.icon] || School
            const pastel = pastels[i % pastels.length]
            return (
              <motion.div
                key={level.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
              >
                <div className="group overflow-hidden rounded-[2.5rem] bg-white shadow-md ring-1 ring-ink/5 transition-transform duration-300 hover:-translate-y-1.5">
                  <div className="relative">
                    <img
                      src={level.image}
                      alt={level.name}
                      className="h-44 w-full object-cover"
                    />
                    <span
                      className={cn(
                        'absolute -bottom-6 left-6 flex h-12 w-12 items-center justify-center rounded-2xl border-4 border-white shadow-md',
                        pastel.soft,
                        pastel.icon
                      )}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                  </div>
                  <div className="p-6 pt-9">
                    <h3 className="font-display text-xl font-semibold text-ink">{level.name}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-soft">{level.summary}</p>
                    <Link
                      to={`/enseignements/${level.slug}`}
                      className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-sun transition-colors hover:text-sun-dark"
                    >
                      Découvrir
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-peach transition-colors group-hover:bg-sun group-hover:text-white">
                        <ArrowRight className="h-4 w-4" />
                      </span>
                    </Link>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
