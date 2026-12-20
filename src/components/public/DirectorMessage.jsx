import { motion } from 'framer-motion'
import { ArrowRight, Quote, Star } from 'lucide-react'
import { Link } from 'react-router-dom'

export function DirectorMessage({ director }) {
  if (!director) return null
  return (
    <section className="bg-white py-16 lg:py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="relative"
        >
          <div
            className="absolute -left-6 -top-6 h-32 w-32 rounded-full bg-sky/70"
            aria-hidden="true"
          />
          <div
            className="absolute -bottom-8 -right-4 hidden h-24 w-24 rounded-[1.75rem] bg-butter rotate-6 sm:block"
            aria-hidden="true"
          />
          <img
            src={director.photo}
            alt={director.name}
            className="relative aspect-[4/3] w-full rounded-[2.5rem] border-[6px] border-white object-cover shadow-xl"
          />
          <div className="absolute -bottom-6 left-6 flex items-center gap-3 rounded-2xl bg-lagoon px-5 py-3.5 text-white shadow-lg">
            <Quote className="h-5 w-5 shrink-0 text-butter" />
            <div className="text-sm font-semibold leading-tight">
              {director.signature}
              <span className="block text-xs font-normal text-white/60">{director.title}</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-cream px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-sun">
            Mot du Directeur
          </span>
          <h2 className="font-display text-3xl font-semibold leading-snug text-ink sm:text-4xl">
            Inspire la croissance,
            <br />
            apprends chaque jour
          </h2>
          <p className="mt-6 text-base leading-relaxed text-ink-soft sm:text-lg">
            {director.message}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-full bg-sun px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-sun/25 transition-colors hover:bg-sun-dark"
            >
              Parler à l&apos;équipe <ArrowRight className="h-4 w-4" />
            </Link>
            <span className="inline-flex items-center gap-2 text-sm font-medium text-ink-soft">
              <Star className="h-4 w-4 fill-butter text-butter" />
              Un accompagnement du primaire au lycée
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
