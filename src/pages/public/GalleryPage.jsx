import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Play } from 'lucide-react'
import { publicService } from '@/services/publicService'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Lightbox } from '@/components/common/Lightbox'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { PageHero } from '@/components/public/PageHero'
import { FilterPills } from '@/components/public/FilterPills'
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

const pastels = ['bg-peach', 'bg-mint', 'bg-lavender', 'bg-sky', 'bg-butter', 'bg-rose']
const filterItems = categories.map((cat) => ({ value: cat.id, label: cat.label }))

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

  if (loading) return <LoadingSpinner className="min-h-[50vh] bg-cream" />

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
      <PageHero
        eyebrow="Album"
        title="Galerie"
        description="Photos et vidéos de la vie du campus : c'est ici que l'école prend vie."
      />

      <section className="bg-white pb-20 pt-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FilterPills items={filterItems} value={filter} onChange={setFilter} className="mb-10" />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item, i) => (
              <motion.button
                key={item.id}
                type="button"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.03 }}
                className={cn(
                  'group relative overflow-hidden p-2.5 text-left shadow-md transition-transform duration-300 hover:-translate-y-1',
                  pastels[i % pastels.length]
                )}
                onClick={() => openItem(item)}
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="h-56 w-full rounded-[1.6rem] object-cover transition duration-500 group-hover:scale-[1.03]"
                />
                {item.type === 'video' && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-sun shadow-lg">
                      <Play className="h-6 w-6 fill-current" />
                    </div>
                  </div>
                )}
                <div className="pointer-events-none absolute bottom-4 left-4 right-4 opacity-0 transition group-hover:opacity-100">
                  <p className="w-fit rounded-full bg-white px-4 py-1.5 text-xs font-bold text-ink shadow-md">
                    {item.title}
                  </p>
                </div>
              </motion.button>
            ))}
          </div>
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
        <DialogContent className="max-w-3xl rounded-[2rem]">
          <DialogHeader>
            <DialogTitle className="font-display text-ink">{videoItem?.title}</DialogTitle>
          </DialogHeader>
          {videoItem?.videoUrl && (
            <div className="aspect-video overflow-hidden rounded-[1.5rem]">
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
