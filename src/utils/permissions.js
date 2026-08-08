import { ROLES } from '@/utils/constants'

/**
 * Permissions de l'application. Les rôles super_admin et admin partagent
 * la plupart des droits administratifs, mais seulement le super_admin dispose
 * des permissions sensibles (gestion des comptes/utilisateurs).
 */
export const PERMISSIONS = {
  MANAGE_USERS: 'manage.users',
  MANAGE_ROLES: 'manage.roles',
  MANAGE_SETTINGS: 'manage.settings',
  RECONCILE_PAYMENTS: 'reconcile.payments',
  VIEW_COMMUNICATIONS: 'view.communications',
}

const PERMISSION_ROLES = {
  // Droits communs aux deux rôles admin
  [PERMISSIONS.MANAGE_SETTINGS]: [ROLES.SUPER_ADMIN],
  [PERMISSIONS.MANAGE_USERS]: [ROLES.SUPER_ADMIN],
  [PERMISSIONS.MANAGE_ROLES]: [ROLES.SUPER_ADMIN],
  [PERMISSIONS.RECONCILE_PAYMENTS]: [ROLES.SUPER_ADMIN, ROLES.ADMIN],
  [PERMISSIONS.VIEW_COMMUNICATIONS]: [ROLES.SUPER_ADMIN, ROLES.ADMIN],
}

export const isSuperAdmin = (role) => role === ROLES.SUPER_ADMIN

export function can(role, permission) {
  const roles = PERMISSION_ROLES[permission]
  if (!roles) return false
  return roles.includes(role)
}