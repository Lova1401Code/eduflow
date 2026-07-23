import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { publicService } from '@/services/publicService'
import { Button } from '@/components/ui/button'
import { Lightbox } from '@/components/common/Lightbox'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { cn } from '@/utils/cn'

const categories = ['tous', 'étudiants', 'cours', 'laboratoires', 'événements', 'cérémonies', 'campus']

export default function GalleryPage() {
  const [items, setItems] = useState([])
  const [filter, setFilter] = useState('tous')
  const [loading, setLoading] = useState(true)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState(0)

  useEffect(() => {
    publicService.getGallery().then((data) => {
      setItems(data)
      setLoading(false)
    })
  }, [])

  const filtered = useMemo(() => {
    if (filter === 'tous') return items
    return items.filter((i) => i.category === filter)
  }, [items, filter])

  if (loading) return <LoadingSpinner className="min-h-[50vh]" />

  return (
    <div>
      <section className="bg-gradient-to-br from-slate-900 to-indigo-900 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold">Galerie</h1>
          <p className="mt-3 text-indigo-100">La vie du campus en images</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <Button
              key={cat}
              size="sm"
              variant={filter === cat ? 'default' : 'outline'}
              onClick={() => setFilter(cat)}
              className="capitalize"
            >
              {cat}
            </Button>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item, i) => (
            <motion.button
              key={item.id}
              type="button"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.03 }}
              className={cn('group relative overflow-hidden rounded-xl text-left shadow-sm')}
              onClick={() => {
                setLightboxIndex(i)
                setLightboxOpen(true)
              }}
            >
              <img src={item.image} alt={item.title} className="h-56 w-full object-cover transition group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 transition group-hover:opacity-100" />
              <div className="absolute bottom-0 left-0 p-4 text-white opacity-0 transition group-hover:opacity-100">
                <p className="font-medium">{item.title}</p>
                <p className="text-xs capitalize text-white/80">{item.category}</p>
              </div>
            </motion.button>
          ))}
        </div>
      </section>

      <Lightbox
        images={filtered}
        index={lightboxIndex}
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onChange={setLightboxIndex}
      />
    </div>
  )
}
