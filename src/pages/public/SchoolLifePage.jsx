import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { publicService } from '@/services/publicService'
import { Card, CardContent } from '@/components/ui/card'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'

export default function SchoolLifePage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    publicService.getSchoolLife().then((d) => {
      setData(d)
      setLoading(false)
    })
  }, [])

  if (loading || !data) return <LoadingSpinner className="min-h-[50vh]" />

  return (
    <div>
      <section className="bg-gradient-to-br from-slate-900 to-indigo-900 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold">Vie scolaire</h1>
          <p className="mt-3 max-w-2xl text-indigo-100">{data.intro}</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {data.sections.map((section, i) => (
            <motion.div
              key={section.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.04 }}
            >
              <Card className="h-full overflow-hidden border-0 shadow-sm">
                <img src={section.image} alt={section.title} className="h-40 w-full object-cover" />
                <CardContent className="p-5">
                  <h2 className="font-bold">{section.title}</h2>
                  <p className="mt-2 text-sm text-muted-foreground">{section.description}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  )
}
