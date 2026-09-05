import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Building2,
  GraduationCap,
  HeartHandshake,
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
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { formatDate, getInitials } from '@/utils/format'

const iconMap = {
  GraduationCap,
  Trophy,
  HeartHandshake,
  Sparkles,
  Shield,
  Building2,
}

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

  return (
    <div>
      <HeroSection school={school} />
      <DirectorMessage director={director} />

      <section className="bg-slate-50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="mb-2 text-center text-3xl font-bold">Pourquoi choisir notre école ?</h2>
          <p className="mb-10 text-center text-muted-foreground">
            Six raisons qui font la différence pour nos familles
          </p>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {whyChoose.map((item, i) => {
              const Icon = iconMap[item.icon] || Sparkles
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.06 }}
                >
                  <Card className="h-full border-0 shadow-sm">
                    <CardContent className="p-6">
                      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-primary">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="font-semibold">{item.title}</h3>
                      <p className="mt-2 text-sm text-muted-foreground">{item.description}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      <LevelCards levels={levels} />
      <StatsStrip stats={stats} />

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold">Nos infrastructures</h2>
            <p className="mt-2 text-muted-foreground">Un campus pensé pour apprendre et s&apos;épanouir</p>
          </div>
          <Button asChild variant="outline">
            <Link to="/galerie">Galerie</Link>
          </Button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {infrastructures.map((infra) => (
            <div key={infra.id} className="group overflow-hidden rounded-xl shadow-sm">
              <img
                src={infra.image}
                alt={infra.name}
                className="h-48 w-full object-cover transition group-hover:scale-[1.02]"
              />
              <div className="border border-t-0 border-border bg-white p-4">
                <h3 className="font-semibold">{infra.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{infra.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <div className="mb-6 flex items-end justify-between">
                <h2 className="text-3xl font-bold">Dernières actualités</h2>
                <Button asChild variant="outline" size="sm">
                  <Link to="/actualites">Voir tout</Link>
                </Button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {news.map((article) => (
                  <Link
                    key={article.id}
                    to={`/actualites/${article.slug}`}
                    className="group overflow-hidden rounded-xl border border-border bg-white shadow-sm transition hover:shadow-md"
                  >
                    <img src={article.image} alt={article.title} className="h-40 w-full object-cover" />
                    <div className="p-4">
                      <p className="text-xs text-muted-foreground">{formatDate(article.date)}</p>
                      <h3 className="mt-1 font-semibold group-hover:text-primary">{article.title}</h3>
                      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{article.excerpt}</p>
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

      <section className="bg-slate-50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="mb-10 text-center text-3xl font-bold">Témoignages</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <Card key={t.id} className="border-0 shadow-sm">
                <CardContent className="p-6">
                  <p className="text-sm leading-relaxed text-muted-foreground">&ldquo;{t.content}&rdquo;</p>
                  <div className="mt-5 flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src={t.avatar} />
                      <AvatarFallback>
                        {getInitials(t.name.split(' ')[0], t.name.split(' ')[1] || '')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-semibold">{t.name}</p>
                      <p className="text-xs text-muted-foreground">{t.role}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between">
          <h2 className="text-3xl font-bold">Galerie rapide</h2>
          <Button asChild variant="outline">
            <Link to="/galerie">Voir la galerie</Link>
          </Button>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {gallery.slice(0, 8).map((item) => (
            <Link key={item.id} to="/galerie" className="overflow-hidden rounded-xl">
              <img src={item.image} alt={item.title} className="h-36 w-full object-cover transition hover:scale-105 sm:h-44" />
            </Link>
          ))}
        </div>
      </section>

      <CtaEnroll
        subtitle="Rejoignez l'École Privée EduFlow pour la rentrée 2026–2027. Places limitées par niveau."
      />
    </div>
  )
}
