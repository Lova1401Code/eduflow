import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'

export function HeroSection({ school }) {
  if (!school) return null
  return (
    <section className="relative overflow-hidden">
      <img
        src={school.heroImage}
        alt={school.name}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-indigo-950/75 to-slate-900/40" />
      <div className="relative mx-auto flex max-w-7xl flex-col gap-8 px-4 py-28 sm:px-6 lg:px-8 lg:py-36">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-2xl text-white"
        >
          <p className="mb-3 text-sm font-medium uppercase tracking-wider text-indigo-200">
            Antananarivo · Madagascar
          </p>
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            {school.name}
          </h1>
          <p className="mt-5 text-xl text-indigo-100">{school.slogan}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/inscriptions">S&apos;inscrire</Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link to="/contact">Nous contacter</Link>
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
