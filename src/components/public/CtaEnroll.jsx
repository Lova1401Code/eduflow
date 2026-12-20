import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Phone, Star } from 'lucide-react'

export function CtaEnroll({ title = 'Les inscriptions sont ouvertes', subtitle }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 lg:py-20 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="relative grid gap-10 overflow-hidden rounded-[3rem] bg-lagoon px-8 py-14 shadow-2xl sm:px-10 lg:grid-cols-[1fr_auto] lg:items-center lg:px-16"
      >
        <div className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-white/5" />
        <div className="pointer-events-none absolute -bottom-20 left-1/3 h-64 w-64 rounded-full bg-white/5" />
        <div className="pointer-events-none absolute right-10 top-8 hidden animate-wiggle lg:block">
          <Star className="h-8 w-8 fill-butter text-butter" />
        </div>

        <div className="relative text-center lg:text-left">
          <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-butter">
            <Star className="h-3.5 w-3.5" /> Admission
          </span>
          <h2 className="font-display text-3xl font-semibold leading-snug text-white sm:text-4xl">
            {title}
          </h2>
          {subtitle && <p className="mt-4 max-w-xl text-white/60 lg:pr-10">{subtitle}</p>}
          <Link
            to="/contact"
            className="mt-8 inline-flex items-center gap-2 rounded-full border-2 border-white/30 px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-ink"
          >
            <Phone className="h-4 w-4" /> Contacter le secrétariat
          </Link>
        </div>

        <div className="relative mx-auto w-full max-w-xs">
          <div className="absolute -right-4 -top-6 h-20 w-20 -rotate-6 rounded-full bg-mint/20" aria-hidden="true" />
          <div className="relative rotate-2 rounded-[2rem] bg-sun p-7 text-white shadow-xl transition-transform hover:rotate-0">
            <span className="mb-3 inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase tracking-widest">
              Parlez-nous de votre enfant
            </span>
            <h3 className="font-display text-2xl font-semibold leading-snug">
              Réservez sa place aujourd&apos;hui
            </h3>
            <div className="mt-5 flex items-center gap-3 rounded-2xl bg-white/15 px-4 py-3">
              <Phone className="h-5 w-5 shrink-0" />
              <span className="font-display text-lg font-semibold tracking-wide">+261 20 22 123 45</span>
            </div>
            <Link
              to="/inscriptions"
              className="mt-5 flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-sun transition-colors hover:bg-cream"
            >
              Préparer l&apos;inscription
            </Link>
          </div>
        </div>
      </motion.div>
    </section>
  )
}
