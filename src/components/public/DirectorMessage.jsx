import { motion } from 'framer-motion'
import { Quote } from 'lucide-react'

export function DirectorMessage({ director }) {
  if (!director) return null
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="grid items-center gap-8 overflow-hidden rounded-2xl border border-border bg-white shadow-sm lg:grid-cols-[280px_1fr]"
      >
        <img
          src={director.photo}
          alt={director.name}
          className="h-64 w-full object-cover lg:h-full"
        />
        <div className="p-6 sm:p-8 lg:pr-10">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-primary">
            <Quote className="h-5 w-5" />
          </div>
          <h2 className="text-2xl font-bold">Mot du Directeur</h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            {director.message}
          </p>
          <p className="mt-6 font-semibold text-foreground">{director.signature}</p>
          <p className="text-sm text-muted-foreground">{director.title}</p>
        </div>
      </motion.div>
    </section>
  )
}
