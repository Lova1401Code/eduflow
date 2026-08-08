/**
 * Masque les coordonnées personnelles (RGPD) dans les listes publiques.
 * Ne conserve que le début du contact pour permettre l'identification,
 * sans exposer le numéro ou l'adresse complète.
 */
export function maskContact(contact) {
  const value = String(contact || '').trim()
  if (!value) return '—'
  if (value.includes('@')) {
    const [local, domain] = value.split('@')
    const head = local.slice(0, 2)
    const rest = local.slice(2).replace(/./g, '•')
    return `${head}${rest}@${domain}`
  }
  // numéro de téléphone : conserve les 3 premiers chiffres
  const digits = value.replace(/\D/g, '')
  if (digits.length >= 6) {
    return `${value.slice(0, 3)} ${'•'.repeat(Math.min(6, digits.length - 3))} (masqué)`
  }
  return '••• (masqué)'
}