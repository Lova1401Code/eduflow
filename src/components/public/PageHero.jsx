import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Pencil, Sparkles, Star } from 'lucide-react'
import { CloudDivider } from '@/components/public/CloudDivider'

function Decor() {
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -left-6 top-10 hidden animate-wiggle items-center justify-center rounded-full bg-mint shadow-md sm:flex h-14 w-14"
      >
        <Pencil className="h-6 w-6 -rotate-12 text-lagoon" />
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-4 bottom-16 hidden animate-float items-center justify-center rounded-full bg-lavender shadow-md sm:flex h-12 w-12"
      >
        <Star className="h-5 w-5 fill-royal text-royal" />
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-1/4 top-2 hidden animate-float-slow lg:flex items-center justify-center rounded-full bg-butter shadow-md h-10 w-10"
      >
        <Sparkles className="h-4 w-4 text-ink" />
      </span>
    </>
  )
}

function BackLink({ backTo, backLabel }) {
  if (!backTo) return null
  return (
    <Link
      to={backTo}
      className="mb-8 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-ink shadow-sm transition-all hover:shadow-md"
    >
      <ArrowLeft className="h-4 w-4 text-sun" />
      {backLabel || 'Retour'}
    </Link>
  )
}

export function PageHero({
  eyebrow,
  title,
  description,
  image,
  imageAlt = '',
  backTo,
  backLabel,
  divider = 'text-white',
  align = 'center',
  children,
}) {
  const hasImage = Boolean(image)
  const contentAlign = align === 'left' || hasImage ? 'text-left' : 'text-center'

  const Content = (
    <>
      {!hasImage && <BackLink backTo={backTo} backLabel={backLabel} />}
      {eyebrow && (
        <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-sun shadow-sm">
          <Sparkles className="h-3.5 w-3.5" />
          {eyebrow}
        </span>
      )}
      <h1 className="font-display text-3xl font-semibold leading-tight text-ink sm:text-4xl lg:text-5xl">
        {title}
      </h1>
      {description && (
        <p
          className={`mt-4 max-w-2xl text-ink-soft ${contentAlign === 'text-center' ? 'mx-auto' : ''}`}
        >
          {description}
        </p>
      )}
      {children}
    </>
  )

  return (
    <>
      <section className="relative overflow-hidden bg-cream">
        <div className="pointer-events-none absolute -right-40 -top-40 h-96 w-96 rounded-full bg-butter/60 blur-3xl" />
        <div className="pointer-events-none absolute -left-40 bottom-0 h-80 w-80 rounded-full bg-sky/40 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 lg:px-8 lg:pb-24 lg:pt-14">
          <Decor />
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className={contentAlign === 'text-center' ? 'text-center' : 'text-left'}
          >
            {hasImage ? (
              <div className="grid items-center gap-10 lg:grid-cols-2">
                <div>
                  <BackLink backTo={backTo} backLabel={backLabel} />
                  {eyebrow && (
                    <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-sun shadow-sm">
                      <Sparkles className="h-3.5 w-3.5" />
                      {eyebrow}
                    </span>
                  )}
                  <h1 className="font-display text-3xl font-semibold leading-tight text-ink sm:text-4xl lg:text-5xl">
                    {title}
                  </h1>
                  {description && <p className="mt-4 max-w-2xl text-ink-soft">{description}</p>}
                  {children}
                </div>
                <div className="relative">
                  <div
                    aria-hidden="true"
                    className="absolute -right-6 -top-6 h-32 w-32 rounded-[2rem] bg-butter"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute -bottom-8 -left-4 h-24 w-24 rounded-full bg-peach"
                  />
                  <img
                    src={image}
                    alt={imageAlt}
                    className="relative aspect-[4/3] w-full rounded-[2.5rem] border-[6px] border-white object-cover shadow-xl"
                  />
                </div>
              </div>
            ) : (
              Content
            )}
          </motion.div>
        </div>
      </section>
      {divider && <CloudDivider className={divider} />}
    </>
  )
}
