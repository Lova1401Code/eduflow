import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, BookOpen, GraduationCap, School } from 'lucide-react'
import { publicService } from '@/services/publicService'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'

const icons = { BookOpen, School, GraduationCap }

export default function TeachingsPage() {
  const [levels, setLevels] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    publicService.getLevels().then((data) => {
      setLevels(data)
      setLoading(false)
    })
  }, [])

  if (loading) return <LoadingSpinner className="min-h-[50vh]" />

  return (
    <div>
      <section className="bg-gradient-to-br from-indigo-600 to-violet-700 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold">Nos enseignements</h1>
          <p className="mt-3 max-w-2xl text-indigo-100">
            Un parcours scolaire complet du primaire au lycée, adapté au système éducatif malgache.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8">
          {levels.map((level, i) => {
            const Icon = icons[level.icon] || School
            return (
              <motion.div
                key={level.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="overflow-hidden border-0 shadow-sm">
                  <div className="grid lg:grid-cols-2">
                    <img src={level.image} alt={level.name} className="h-56 w-full object-cover lg:h-full" />
                    <CardContent className="flex flex-col justify-center p-8">
                      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-primary">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h2 className="text-2xl font-bold">{level.name}</h2>
                      <p className="mt-3 text-muted-foreground">{level.description}</p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {level.classes.map((c) => (
                          <span key={c.code} className="rounded-full bg-muted px-3 py-1 text-xs font-medium">
                            {c.code}
                          </span>
                        ))}
                      </div>
                      <Button asChild className="mt-6 w-fit">
                        <Link to={`/enseignements/${level.slug}`}>
                          Voir le détail <ArrowRight className="h-4 w-4" />
                        </Link>
                      </Button>
                    </CardContent>
                  </div>
                </Card>
              </motion.div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
