import { httpClient } from '@/services/api'

export const publicService = {
  async getSchool() { return httpClient.get('/public/school') },
  async getDirector() { return httpClient.get('/public/director') },
  async getWhyChoose() { return httpClient.get('/public/why-choose') },
  async getLevels() { return httpClient.get('/public/levels') },
  async getLevelBySlug(slug) { return httpClient.get(`/public/levels/${slug}`) },
  async getSeries() { return httpClient.get('/public/series') },
  async getSerieBySlug(slug) { return httpClient.get(`/public/series/${slug}`) },
  async getEvents() { return httpClient.get('/public/events') },
  async getInfrastructures() { return httpClient.get('/public/infrastructures') },
  async getAdministration() { return httpClient.get('/public/administration') },
  async getPartners() { return httpClient.get('/public/partners') },
  async getOrgChart() { return httpClient.get('/public/org-chart') },
  async getAbout() { return httpClient.get('/public/about') },
  async getAdmissions() { return httpClient.get('/public/admissions') },
  async getSchoolLife() { return httpClient.get('/public/school-life') },
  async getResults() { return httpClient.get('/public/results') },
  async getCalendar() { return httpClient.get('/public/calendar') },
  async getFaq() { return httpClient.get('/public/faq') },
  async getDownloads() { return httpClient.get('/public/downloads') },
  async getNews() { return httpClient.get('/public/news') },
  async getNewsByCategory(category) {
    if (!category || category === 'Tous') return this.getNews()
    return httpClient.get(`/public/news/category/${category}`)
  },
  async getNewsBySlug(slug) { return httpClient.get(`/public/news/slug/${slug}`) },
  async getRecentNews(limit = 4) { return httpClient.get('/public/news/recent', { limit }) },
  async getTestimonials() { return httpClient.get('/public/testimonials') },
  async getGallery() { return httpClient.get('/public/gallery') },
  async getTeam() { return httpClient.get('/public/team') },
  async getPublicStats() { return httpClient.get('/public/stats') },
  async getDashboardStats() { return httpClient.get('/public/dashboard-stats') },
  async getNotifications() { return httpClient.get('/public/notifications') },
  async submitContact(payload) { return httpClient.post('/public/contact', payload) },
  async submitAdmission(payload) { return httpClient.post('/public/admission-apply', payload) },
}