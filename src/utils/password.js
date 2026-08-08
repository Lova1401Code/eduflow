const SALT = 'eduflow:v1'
const PREFIX = '$edf1$'

function toHex(n) {
  return (n >>> 0).toString(16).padStart(8, '0')
}

/**
 * Hachage de démonstration (non destiné à la production).
 * Combine deux variantes de djb2 sur un sel fixe pour produire
 * un digest stable, stocké à la place du mot de passe en clair.
 */
export function hashPassword(password) {
  const data = `${SALT}:${String(password ?? '')}`
  let h1 = 5381
  let h2 = 52711
  for (let i = 0; i < data.length; i++) {
    const c = data.charCodeAt(i)
    h1 = (h1 * 33) ^ c
    h2 = (h2 * 33) ^ c
  }
  return `${PREFIX}${toHex(h1)}${toHex(h2)}`
}

export function isHashed(value) {
  return typeof value === 'string' && value.startsWith(PREFIX)
}

export function verifyPassword(password, stored) {
  if (!isHashed(stored)) return false
  return hashPassword(password) === stored
}

/**
 * Migre les utilisateurs dont le mot de passe est encore stocké en clair.
 * Retourne true si au moins un utilisateur a été migré.
 */
export function normalizeUserPasswords(users) {
  let changed = false
  for (const u of users) {
    if (!isHashed(u.password)) {
      u.password = hashPassword(u.password)
      changed = true
    }
  }
  return changed
}
