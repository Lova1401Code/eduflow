import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  Building2,
  GraduationCap,
  HeartHandshake,
  Quote,
  Shield,
  Sparkles,
  Trophy,
} from 'lucide-react'
import { publicService } from '@/services/publicService'
import { HeroSection } from '@/components/public/HeroSection'
import { DirectorMessage } from '@/components/public/DirectorMessage'
import { LevelCards } from '@/components/public/LevelCards'
import { StatsStrip } from '@/components/public/StatsStrip'
import { EventsList } from '@/components/public/EventsList'
import { CtaEnroll } from '@/components/public/CtaEnroll'
import { Marquee } from '@/components/public/Marquee'
import { CloudDivider } from '@/components/public/CloudDivider'
import { NewsletterBanner } from '@/components/public/NewsletterBanner'
import { SectionTitle } from '@/components/public/SectionTitle'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { formatDate, getInitials } from '@/utils/format'
import { cn } from '@/utils/cn'

const iconMap = {
  GraduationCap,
  Trophy,
  HeartHandshake,
  Sparkles,
  Shield,
  Building2,
}

const cardPastels = [
  { soft: 'bg-peach', icon: 'text-sun', chip: 'bg-white text-sun' },
  { soft: 'bg-mint', icon: 'text-lagoon', chip: 'bg-white text-lagoon' },
  { soft: 'bg-lavender', icon: 'text-royal', chip: 'bg-white text-royal' },
  { soft: 'bg-rose', icon: 'text-rose', chip: 'bg-white text-rose' },
  { soft: 'bg-sky', icon: 'text-sky', chip: 'bg-white text-sky' },
  { soft: 'bg-butter', icon: 'text-ink', chip: 'bg-white text-ink' },
]

const infraPastels = ['bg-peach', 'bg-mint', 'bg-lavender', 'bg-sky', 'bg-rose', 'bg-butter']

export default function HomePage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      publicService.getSchool(),
      publicService.getDirector(),
      publicService.getWhyChoose(),
      publicService.getLevels(),
      publicService.getPublicStats(),
      publicService.getInfrastructures(),
      publicService.getRecentNews(4),
      publicService.getEvents(),
      publicService.getTestimonials(),
      publicService.getGallery(),
    ]).then(([school, director, whyChoose, levels, stats, infrastructures, news, events, testimonials, gallery]) => {
      setData({
        school,
        director,
        whyChoose: whyChoose || [],
        levels: levels || [],
        stats,
        infrastructures: infrastructures || [],
        news: news || [],
        events: events || [],
        testimonials: testimonials || [],
        gallery: gallery || [],
      })
      setLoading(false)
    }).catch(() => {
      setLoading(false)
    })
  }, [])

  if (loading || !data) return <LoadingSpinner className="min-h-[60vh]" />

  const {
    school,
    director,
    whyChoose,
    levels,
    stats,
    infrastructures,
    news,
    events,
    testimonials,
    gallery,
  } = data

  const marqueeItems = [
    'Nos Programmes',
    ...levels.map((l) => l.name),
    'Réussite & Bienveillance',
    'Excellence',
  ]

  return (
    <div>
      <HeroSection school={school} />

      <section className="bg-white pb-20 pt-6">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionTitle
            eyebrow="Pourquoi nous"
            title="Faites le bon choix pour votre enfant"
            subtitle="Ce que nos familles viennent chercher, année après année"
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {whyChoose.map((item, i) => {
              const Icon = iconMap[item.icon] || Sparkles
              const pastel = cardPastels[i % cardPastels.length]
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.06 }}
                >
                  <div
                    className={cn(
                      'group h-full rounded-[2.5rem] p-7 transition-transform duration-300 hover:-translate-y-1.5',
                      pastel.soft
                    )}
                  >
                    <div
                      className={cn(
                        'mb-5 flex h-14 w-14 items-center justify-center rounded-2xl shadow-md transition-transform group-hover:rotate-6',
                        pastel.chip
                      )}
                    >
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="font-display text-xl font-semibold text-ink">{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink/70">{item.description}</p>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      <DirectorMessage director={director} />

      <Marquee items={marqueeItems} />

      <div className="bg-white">
        <LevelCards levels={levels} />
        <StatsStrip stats={stats} />
      </div>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow="Le campus"
          title="Nos infrastructures"
          subtitle="Un campus pensé pour apprendre, jouer et s'épanouir"
          align="left"
        />
        <div className="space-y-6">
          {infrastructures.map((infra, i) => (
            <motion.div
              key={infra.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4 }}
              className={cn(
                'flex flex-col items-center gap-7 rounded-[2.5rem] p-6 md:flex-row md:p-8 lg:gap-10',
                infraPastels[i % infraPastels.length]
              )}
            >
              <img
                src={infra.image}
                alt={infra.name}
                className={cn(
                  'h-52 w-full shrink-0 rounded-[2rem] object-cover shadow-md md:w-80',
                  i % 2 === 1 && 'md:order-2'
                )}
              />
              <div className={cn('flex-1 text-center md:text-left', i % 2 === 1 && 'md:text-right')}>
                <h3 className="font-display text-2xl font-semibold text-ink">{infra.name}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ink/70 md:text-base">
                  {infra.description}
                </p>
                <Link
                  to="/galerie"
                  className={cn(
                    'mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-ink shadow-sm transition-all hover:shadow-md',
                    i % 2 === 1 && 'md:flex-row-reverse'
                  )}
                >
                  Voir en photo <ArrowRight className="h-4 w-4 text-sun" />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      <CtaEnroll
        subtitle="Rejoignez l'École Privée EduFlow pour la rentrée 2026–2027. Places limitées par niveau."
      />

      <section className="bg-white py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <div className="mb-8 flex items-end justify-between gap-4">
                <div>
                  <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-cream px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-sun">
                    Blog
                  </span>
                  <h2 className="font-display text-3xl font-semibold text-ink">Dernières actualités</h2>
                </div>
                <Link
                  to="/actualites"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-ink shadow-sm hover:shadow-md"
                >
                  Voir tout <ArrowRight className="h-4 w-4 text-sun" />
                </Link>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                {news.map((article) => (
                  <Link
                    key={article.id}
                    to={`/actualites/${article.slug}`}
                    className="group overflow-hidden rounded-[2rem] bg-white shadow-md ring-1 ring-ink/5 transition-transform duration-300 hover:-translate-y-1"
                  >
                    <img
                      src={article.image}
                      alt={article.title}
                      className="h-40 w-full object-cover"
                    />
                    <div className="p-5">
                      <p className="text-xs font-semibold uppercase tracking-widest text-sun">
                        {formatDate(article.date)}
                      </p>
                      <h3 className="mt-2 font-display text-lg font-semibold leading-snug text-ink group-hover:text-sun">
                        {article.title}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-sm text-ink-soft">{article.excerpt}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
            <div className="lg:col-span-2">
              <EventsList events={events} />
            </div>
          </div>
        </div>
      </section>

      <div className="bg-white">
        <CloudDivider className="text-cream" />
      </div>

      <section className="bg-cream py-12 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionTitle
            eyebrow="Témoignages"
            title="Les parents parlent de nous"
            subtitle="La confiance des familles, notre plus belle récompense"
          />
          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className={cn('relative rounded-[2.5rem] bg-white p-7 shadow-md', i % 2 === 1 && 'md:-rotate-1')}
              >
                <Quote className="mb-4 h-8 w-8 text-sun" />
                <p className="text-sm leading-relaxed text-ink/80">&ldquo;{t.content}&rdquo;</p>
                <div className="mt-6 flex items-center gap-3 border-t border-cream-deep pt-4">
                  <Avatar className="border-2 border-white shadow-sm">
                    <AvatarImage src={t.avatar} />
                    <AvatarFallback className="bg-peach text-sun">
                      {getInitials(t.name.split(' ')[0], t.name.split(' ')[1] || '')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-semibold text-ink">{t.name}</p>
                    <p className="text-xs text-ink-soft">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <div className="bg-cream">
        <CloudDivider className="text-white" />
      </div>

      <section className="bg-white pb-4 pt-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-end justify-between gap-4">
            <SectionTitle
              eyebrow="Galerie"
              title="La vie à EduFlow en images"
              className="mb-0"
            />
            <Link
              to="/galerie"
              className="hidden shrink-0 items-center gap-2 rounded-full bg-sun px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-sun/25 transition-colors hover:bg-sun-dark sm:inline-flex"
            >
              Voir la galerie <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {gallery.slice(0, 8).map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.04 }}
              >
                <Link
                  to="/galerie"
                  className={cn(
                    'group block overflow-hidden bg-white p-2 shadow-md',
                    i % 3 === 0 ? 'rounded-[2rem]' : i % 3 === 1 ? 'rounded-full' : 'rounded-[1rem]'
                  )}
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    className="aspect-square w-full rounded-[1.6rem] object-cover transition duration-500 group-hover:scale-105"
                  />
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <div className="bg-white">
        <NewsletterBanner />
      </div>
    </div>
  )
}
