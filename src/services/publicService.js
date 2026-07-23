import newsSeed from '@/mock/news.json'
import formationsSeed from '@/mock/formations.json'
import testimonialsSeed from '@/mock/testimonials.json'
import gallerySeed from '@/mock/gallery.json'
import teamSeed from '@/mock/team.json'
import publicStatsSeed from '@/mock/public-stats.json'
import dashboardStatsSeed from '@/mock/dashboard-stats.json'
import notificationsSeed from '@/mock/notifications.json'
import { simulateDelay } from '@/services/api'

export const publicService = {
  async getNews() {
    await simulateDelay(300)
    return newsSeed
  },

  async getNewsBySlug(slug) {
    await simulateDelay(300)
    const article = newsSeed.find((n) => n.slug === slug)
    if (!article) throw new Error('Article introuvable')
    return article
  },

  async getRecentNews(limit = 3) {
    await simulateDelay(250)
    return [...newsSeed]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, limit)
  },

  async getFormations() {
    await simulateDelay(300)
    return formationsSeed
  },

  async getTestimonials() {
    await simulateDelay(250)
    return testimonialsSeed
  },

  async getGallery() {
    await simulateDelay(300)
    return gallerySeed
  },

  async getTeam() {
    await simulateDelay(300)
    return teamSeed
  },

  async getPublicStats() {
    await simulateDelay(200)
    return publicStatsSeed
  },

  async getDashboardStats() {
    await simulateDelay(300)
    return dashboardStatsSeed
  },

  async getNotifications() {
    await simulateDelay(200)
    return notificationsSeed
  },

  async submitContact(payload) {
    await simulateDelay(700)
    console.info('Contact form submitted (mock):', payload)
    return { success: true, message: 'Message envoyé avec succès' }
  },
}
