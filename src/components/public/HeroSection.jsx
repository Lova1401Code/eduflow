import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, MapPin, Pencil, Phone, Rocket, Star, Trophy, GraduationCap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CloudDivider } from '@/components/public/CloudDivider'

function FloatIcon({ className, delay = false, children }) {
  return (
    <div
      className={`absolute z-10 hidden animate-float items-center justify-center rounded-full shadow-md lg:flex ${delay ? 'animate-float-slow' : ''} ${className}`}
    >
      {children}
    </div>
  )
}

export function HeroSection({ school }) {
  if (!school) return null
  return (
    <>
      <section className="relative overflow-hidden bg-cream">
        <div className="pointer-events-none absolute -right-44 -top-44 h-[480px] w-[480px] rounded-full bg-butter/60 blur-3xl" />
        <div className="pointer-events-none absolute -left-40 top-1/3 h-96 w-96 rounded-full bg-sky/50 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-20 pt-12 sm:px-6 lg:grid-cols-2 lg:px-8 lg:pb-32 lg:pt-16">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="relative z-10"
          >
            <span className="mb-5 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-bold uppercase tracking-widest text-sun shadow-sm">
              <MapPin className="h-3.5 w-3.5" />
              Antananarivo · Madagascar
            </span>
            <h1 className="font-display text-4xl font-semibold leading-[1.15] text-ink sm:text-5xl lg:text-6xl">
              {school.name}
            </h1>
            <p className="mt-6 flex items-start gap-3 text-lg text-ink-soft">
              <span className="mt-1 h-8 w-8 shrink-0 rounded-full bg-lavender" aria-hidden="true" />
              {school.slogan}
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <Button
                asChild
                variant="sun"
                size="lg"
                className="rounded-full px-7 text-base font-semibold shadow-lg shadow-sun/30"
              >
                <Link className="flex items-center gap-2" to="/inscriptions">
                  S&apos;inscrire <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                className="rounded-full bg-white px-7 text-base font-semibold text-ink shadow-sm hover:bg-cream-deep"
              >
                <Link className="flex items-center gap-2" to="/contact">
                  <Phone className="h-4 w-4" /> Nous contacter
                </Link>
              </Button>
            </div>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium text-ink-soft">
              <span className="inline-flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-sun" /> Primaire · Collège · Lycée
              </span>
              <span className="inline-flex items-center gap-2">
                <Star className="h-4 w-4 fill-butter text-butter" /> Accompagnement personnalisé
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="relative"
          >
            <div className="absolute -right-8 -top-10 hidden h-40 w-40 rounded-[2rem] bg-butter sm:block" aria-hidden="true" />
            <div className="absolute -bottom-6 -left-10 h-28 w-28 rounded-full bg-peach sm:block" aria-hidden="true" />
            <img
              src={school.heroImage}
              alt={school.name}
              className="relative w-full rounded-[2.5rem] border-[6px] border-white object-cover shadow-xl aspect-[4/3] lg:aspect-[5/4]"
            />

            <FloatIcon className="-left-6 top-8 h-14 w-14 bg-mint text-lagoon" delay>
              <Pencil className="h-6 w-6 -rotate-12" />
            </FloatIcon>
            <FloatIcon className="-right-4 top-1/3 h-16 w-16 bg-lavender text-royal">
              <Rocket className="h-7 w-7 rotate-12" />
            </FloatIcon>
            <FloatIcon className="-left-4 bottom-10 h-12 w-12 bg-rose text-sun" delay>
              <Star className="h-5 w-5" />
            </FloatIcon>

            <div className="absolute -bottom-5 right-4 flex animate-float items-center gap-2.5 rounded-2xl bg-white px-4 py-3 shadow-lg">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sun/15 text-sun">
                <Trophy className="h-4 w-4" />
              </span>
              <span className="text-sm font-semibold text-ink">
                Exigence &amp; bienveillance
                <span className="block text-xs font-normal text-ink-soft">Suivi individuel de chaque élève</span>
              </span>
            </div>
          </motion.div>
        </div>
      </section>
      <CloudDivider className="text-white" />
    </>
  )
}
