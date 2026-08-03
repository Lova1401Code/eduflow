import { newsService } from '@/services/newsService'
import testimonialsSeed from '@/mock/testimonials.json'
import gallerySeed from '@/mock/gallery.json'
import teamSeed from '@/mock/team.json'
import publicStatsSeed from '@/mock/public-stats.json'
import dashboardStatsSeed from '@/mock/dashboard-stats.json'
import notificationsSeed from '@/mock/notifications.json'
import schoolSeed from '@/mock/school.json'
import directorSeed from '@/mock/director.json'
import whyChooseSeed from '@/mock/why-choose.json'
import levelsSeed from '@/mock/levels.json'
import seriesSeed from '@/mock/series.json'
import eventsSeed from '@/mock/events.json'
import infrastructuresSeed from '@/mock/infrastructures.json'
import administrationSeed from '@/mock/administration.json'
import partnersSeed from '@/mock/partners.json'
import orgChartSeed from '@/mock/org-chart.json'
import admissionsSeed from '@/mock/admissions.json'
import schoolLifeSeed from '@/mock/school-life.json'
import resultsSeed from '@/mock/results.json'
import calendarSeed from '@/mock/calendar.json'
import { examResultService } from '@/services/examResultService'
import { admissionService } from '@/services/admissionService'
import { studentService } from '@/services/studentService'
import { teacherService } from '@/services/teacherService'
import { classService } from '@/services/classService'
import faqSeed from '@/mock/faq.json'
import downloadsSeed from '@/mock/downloads.json'
import aboutSeed from '@/mock/about.json'
import { simulateDelay } from '@/services/api'

export const publicService = {
  async getSchool() {
    await simulateDelay(200)
    return schoolSeed
  },

  async getDirector() {
    await simulateDelay(200)
    return directorSeed
  },

  async getWhyChoose() {
    await simulateDelay(200)
    return whyChooseSeed
  },

  async getLevels() {
    await simulateDelay(250)
    return levelsSeed
  },

  async getLevelBySlug(slug) {
    await simulateDelay(250)
    const level = levelsSeed.find((l) => l.slug === slug)
    if (!level) throw new Error('Cycle introuvable')
    return level
  },

  async getSeries() {
    await simulateDelay(250)
    return seriesSeed
  },

  async getSerieBySlug(slug) {
    await simulateDelay(250)
    const serie = seriesSeed.find((s) => s.slug === slug)
    if (!serie) throw new Error('Série introuvable')
    return serie
  },

  async getEvents() {
    await simulateDelay(250)
    return eventsSeed
  },

  async getInfrastructures() {
    await simulateDelay(250)
    return infrastructuresSeed
  },

  async getAdministration() {
    await simulateDelay(250)
    return administrationSeed
  },

  async getPartners() {
    await simulateDelay(200)
    return partnersSeed
  },

  async getOrgChart() {
    await simulateDelay(200)
    return orgChartSeed
  },

  async getAbout() {
    await simulateDelay(250)
    return aboutSeed
  },

  async getAdmissions() {
    await simulateDelay(300)
    return admissionsSeed
  },

  async getSchoolLife() {
    await simulateDelay(300)
    return schoolLifeSeed
  },

  async getResults() {
    await simulateDelay(250)
    const results = await examResultService.getAll()
    const published = results.filter((r) => r.published)
    const admittedByExam = {}
    for (const r of published) {
      admittedByExam[r.exam] = admittedByExam[r.exam] || {}
      admittedByExam[r.exam][r.year] = await admissionService.getAdmittedByExam(r.exam, r.year)
    }
    return {
      ...resultsSeed,
      examResults: published,
      admittedByExam,
    }
  },

  async getCalendar() {
    await simulateDelay(250)
    return calendarSeed
  },

  async getFaq() {
    await simulateDelay(200)
    return faqSeed
  },

  async getDownloads() {
    await simulateDelay(200)
    return downloadsSeed
  },

  async getNews() {
    await simulateDelay(300)
    return newsService.getAll()
  },

  async getNewsByCategory(category) {
    const news = await this.getNews()
    if (!category || category === 'Tous') return news
    return news.filter((n) => n.category === category)
  },

  async getNewsBySlug(slug) {
    await simulateDelay(300)
    const article = await newsService.getBySlug(slug)
    if (!article) throw new Error('Article introuvable')
    return article
  },

  async getRecentNews(limit = 4) {
    await simulateDelay(250)
    const news = await newsService.getAll()
    return [...news]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, limit)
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
    const [students, teachers, classes, examResults] = await Promise.all([
      studentService.getAll(),
      teacherService.getAll(),
      classService.getAll(),
      examResultService.getAll(),
    ])
    const rooms = new Set(classes.map((c) => c.room).filter(Boolean)).size
    const published = examResults.filter((r) => r.published)
    const rates = published.map((r) => parseInt(String(r.rate).replace(/[^\d]/g, ''), 10) || 0)
    const successRate = rates.length
      ? Math.round(rates.reduce((a, b) => a + b, 0) / rates.length)
      : publicStatsSeed.successRate
    return {
      ...publicStatsSeed,
      students: students.length,
      teachers: teachers.length,
      rooms: rooms || publicStatsSeed.rooms,
      successRate,
    }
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

  async submitAdmission(payload) {
    await admissionService.apply(payload)
    return { success: true, message: 'Demande d\'inscription enregistrée' }
  },
}
