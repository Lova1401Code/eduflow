import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Clock, GraduationCap } from 'lucide-react'
import { publicService } from '@/services/publicService'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'

export default function FormationsPage() {
  const [formations, setFormations] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    publicService.getFormations().then((data) => {
      setFormations(data)
      setLoading(false)
    })
  }, [])

  if (loading) return <LoadingSpinner className="min-h-[50vh]" />

  return (
    <div>
      <section className="bg-gradient-to-br from-indigo-600 to-violet-700 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold">Nos formations</h1>
          <p className="mt-3 max-w-2xl text-indigo-100">
            Des programmes professionnalisants adaptés aux besoins du marché malgache et international.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {formations.map((f, i) => (
            <motion.div
              key={f.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <Card className="h-full overflow-hidden border-0 shadow-sm transition hover:shadow-md">
                <img src={f.image} alt={f.name} className="h-44 w-full object-cover" />
                <CardContent className="p-6">
                  <h2 className="text-xl font-bold">{f.name}</h2>
                  <p className="mt-2 text-sm text-muted-foreground">{f.description}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Badge variant="secondary" className="gap-1">
                      <Clock className="h-3 w-3" /> {f.duration}
                    </Badge>
                    <Badge variant="outline" className="gap-1">
                      <GraduationCap className="h-3 w-3" /> {f.level}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  )
}
