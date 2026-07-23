import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, BookOpen, School, Trophy, Users } from 'lucide-react'
import { publicService } from '@/services/publicService'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { formatDate, getInitials } from '@/utils/format'

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.5 },
}

export default function HomePage() {
  const [stats, setStats] = useState(null)
  const [news, setNews] = useState([])
  const [testimonials, setTestimonials] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      publicService.getPublicStats(),
      publicService.getRecentNews(3),
      publicService.getTestimonials(),
    ]).then(([s, n, t]) => {
      setStats(s)
      setNews(n)
      setTestimonials(t)
      setLoading(false)
    })
  }, [])

  if (loading) return <LoadingSpinner className="min-h-[60vh]" />

  const statItems = [
    { label: 'Élèves', value: stats.students, icon: Users },
    { label: 'Enseignants', value: stats.teachers, icon: BookOpen },
    { label: 'Salles', value: stats.rooms, icon: School },
    { label: 'Réussite', value: `${stats.successRate}%`, icon: Trophy },
  ]

  return (
    <div>
      <section className="relative overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1800&q=80"
          alt="Campus moderne"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-indigo-950/70 to-slate-900/40" />
        <div className="relative mx-auto flex max-w-7xl flex-col gap-8 px-4 py-28 sm:px-6 lg:px-8 lg:py-36">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl text-white">
            <span className="mb-4 inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-medium backdrop-blur">
              Écoles privées · Madagascar
            </span>
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              L&apos;excellence éducative, simplifiée
            </h1>
            <p className="mt-5 text-lg text-indigo-100">
              EduFlow Academy forme les leaders de demain avec un accompagnement personnalisé, des infrastructures modernes et une pédagogie innovante.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/contact">Demander une démo <ArrowRight className="h-4 w-4" /></Link>
              </Button>
              <Button asChild size="lg" variant="secondary">
                <Link to="/formations">Découvrir nos formations</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <motion.div {...fadeUp} className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Une école tournée vers l&apos;avenir</h2>
            <p className="mt-4 text-muted-foreground leading-relaxed">
              Située à Antananarivo, EduFlow Academy accompagne les élèves du collège au lycée, ainsi que les centres de formation professionnelle.
              Notre mission : offrir un environnement stimulant, inclusif et connecté aux besoins du marché malgache et international.
            </p>
            <Button asChild className="mt-6" variant="outline">
              <Link to="/a-propos">En savoir plus</Link>
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <img src="https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=600&q=80" alt="Salle de classe" className="h-48 rounded-xl object-cover shadow-sm sm:h-56" />
            <img src="https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=600&q=80" alt="Étudiants" className="mt-8 h-48 rounded-xl object-cover shadow-sm sm:h-56" />
          </div>
        </motion.div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          {statItems.map((item, i) => (
            <motion.div key={item.label} {...fadeUp} transition={{ delay: i * 0.08 }}>
              <Card className="border-0 bg-gradient-to-br from-indigo-50 to-white shadow-sm">
                <CardContent className="flex items-center gap-4 p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-white">
                    <item.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{item.value}</p>
                    <p className="text-sm text-muted-foreground">{item.label}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-10 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold">Actualités récentes</h2>
            <p className="mt-2 text-muted-foreground">Restez informé de la vie de l&apos;établissement</p>
          </div>
          <Button asChild variant="outline">
            <Link to="/actualites">Voir tout</Link>
          </Button>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {news.map((article, i) => (
            <motion.div key={article.id} {...fadeUp} transition={{ delay: i * 0.1 }}>
              <Link to={`/actualites/${article.slug}`} className="group block overflow-hidden rounded-xl border border-border bg-white shadow-sm transition hover:shadow-md">
                <img src={article.image} alt={article.title} className="h-44 w-full object-cover transition group-hover:scale-[1.02]" />
                <div className="p-5">
                  <p className="text-xs text-muted-foreground">{formatDate(article.date)}</p>
                  <h3 className="mt-2 font-semibold group-hover:text-primary">{article.title}</h3>
                  <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{article.excerpt}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="bg-slate-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="mb-10 text-center text-3xl font-bold">Ils nous font confiance</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <Card key={t.id} className="border-0 shadow-sm">
                <CardContent className="p-6">
                  <p className="text-sm leading-relaxed text-muted-foreground">&ldquo;{t.content}&rdquo;</p>
                  <div className="mt-5 flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src={t.avatar} />
                      <AvatarFallback>{getInitials(t.name.split(' ')[0], t.name.split(' ')[1] || '')}</AvatarFallback>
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

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-8 py-14 text-center text-white shadow-lg">
          <h2 className="text-3xl font-bold">Prêt à transformer votre établissement ?</h2>
          <p className="mx-auto mt-3 max-w-xl text-indigo-100">
            Demandez une démonstration d&apos;EduFlow et découvrez comment simplifier la gestion scolaire au quotidien.
          </p>
          <Button asChild size="lg" variant="secondary" className="mt-8">
            <Link to="/contact">Demander une démo</Link>
          </Button>
        </div>
      </section>
    </div>
  )
}
