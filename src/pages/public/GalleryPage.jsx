import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Play } from 'lucide-react'
import { publicService } from '@/services/publicService'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Lightbox } from '@/components/common/Lightbox'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { cn } from '@/utils/cn'

const categories = [
  { id: 'tous', label: 'Tous' },
  { id: 'vie-scolaire', label: 'Vie scolaire' },
  { id: 'sport', label: 'Sport' },
  { id: 'ceremonies', label: 'Cérémonies' },
  { id: 'excursions', label: 'Excursions' },
  { id: 'clubs', label: 'Clubs' },
  { id: 'remise-des-diplomes', label: 'Remise des diplômes' },
  { id: 'journees-culturelles', label: 'Journées culturelles' },
]

export default function GalleryPage() {
  const [items, setItems] = useState([])
  const [filter, setFilter] = useState('tous')
  const [loading, setLoading] = useState(true)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState(0)
  const [videoItem, setVideoItem] = useState(null)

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

  const imagesOnly = useMemo(() => filtered.filter((i) => i.type !== 'video'), [filtered])

  if (loading) return <LoadingSpinner className="min-h-[50vh]" />

  const openItem = (item) => {
    if (item.type === 'video') {
      setVideoItem(item)
      return
    }
    const idx = imagesOnly.findIndex((i) => i.id === item.id)
    setLightboxIndex(Math.max(0, idx))
    setLightboxOpen(true)
  }

  return (
    <div>
      <section className="bg-gradient-to-br from-slate-900 to-indigo-900 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold">Galerie</h1>
          <p className="mt-3 text-indigo-100">Photos et vidéos de la vie du campus</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <Button
              key={cat.id}
              size="sm"
              variant={filter === cat.id ? 'default' : 'outline'}
              onClick={() => setFilter(cat.id)}
            >
              {cat.label}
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
              onClick={() => openItem(item)}
            >
              <img
                src={item.image}
                alt={item.title}
                className="h-56 w-full object-cover transition group-hover:scale-105"
              />
              {item.type === 'video' && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90 text-primary">
                    <Play className="h-6 w-6 fill-current" />
                  </div>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 transition group-hover:opacity-100" />
              <div className="absolute bottom-0 left-0 p-4 text-white opacity-0 transition group-hover:opacity-100">
                <p className="font-medium">{item.title}</p>
              </div>
            </motion.button>
          ))}
        </div>
      </section>

      <Lightbox
        images={imagesOnly}
        index={lightboxIndex}
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onChange={setLightboxIndex}
      />

      <Dialog open={Boolean(videoItem)} onOpenChange={(o) => !o && setVideoItem(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{videoItem?.title}</DialogTitle>
          </DialogHeader>
          {videoItem?.videoUrl && (
            <div className="aspect-video overflow-hidden rounded-xl">
              <iframe
                src={videoItem.videoUrl}
                title={videoItem.title}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
