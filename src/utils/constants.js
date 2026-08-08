export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  TEACHER: 'teacher',
  PARENT: 'parent',
  STUDENT: 'student',
}

export const ROLE_LABELS = {
  [ROLES.SUPER_ADMIN]: 'Super Admin',
  [ROLES.ADMIN]: 'Administrateur',
  [ROLES.TEACHER]: 'Enseignant',
  [ROLES.PARENT]: 'Parent',
  [ROLES.STUDENT]: 'Élève',
}

export const ADMIN_ROLES = [ROLES.SUPER_ADMIN, ROLES.ADMIN]

export const GRADE_TYPES = {
  DEVOIR: 'devoir',
  INTERROGATION: 'interrogation',
  EXAMEN: 'examen',
}

export const GRADE_TYPE_LABELS = {
  [GRADE_TYPES.DEVOIR]: 'Devoir',
  [GRADE_TYPES.INTERROGATION]: 'Interrogation',
  [GRADE_TYPES.EXAMEN]: 'Examen',
}

export const STUDENT_STATUSES = {
  ACTIF: 'actif',
  INACTIF: 'inactif',
  DIPLOME: 'diplômé',
}

export const STUDENT_STATUS_LABELS = {
  [STUDENT_STATUSES.ACTIF]: 'Actif',
  [STUDENT_STATUSES.INACTIF]: 'Inactif',
  [STUDENT_STATUSES.DIPLOME]: 'Diplômé',
}

export const ABSENCE_STATUSES = {
  ABSENT: 'absent',
  RETARD: 'retard',
  ABSENT_JOURNEE: 'absent_journee',
}

export const ABSENCE_STATUS_LABELS = {
  [ABSENCE_STATUSES.ABSENT]: 'Absence',
  [ABSENCE_STATUSES.RETARD]: 'Retard',
  [ABSENCE_STATUSES.ABSENT_JOURNEE]: 'Absence journée',
}

export const JUSTIFICATION_STATUSES = {
  NONE: 'none',
  PENDING: 'pending',
  APPROVED: 'approved',
  REFUSED: 'refused',
}

export const JUSTIFICATION_STATUS_LABELS = {
  [JUSTIFICATION_STATUSES.NONE]: 'Non justifiée',
  [JUSTIFICATION_STATUSES.PENDING]: 'Justification en attente',
  [JUSTIFICATION_STATUSES.APPROVED]: 'Justifiée',
  [JUSTIFICATION_STATUSES.REFUSED]: 'Justification refusée',
}

export const ADMISSION_STATUSES = {
  PENDING: 'en attente',
  ADMITTED: 'admis',
  REFUSED: 'refusé',
}

export const ADMISSION_STATUS_LABELS = {
  [ADMISSION_STATUSES.PENDING]: 'En attente',
  [ADMISSION_STATUSES.ADMITTED]: 'Admis',
  [ADMISSION_STATUSES.REFUSED]: 'Refusé',
}

export const EXAMS = ['CEPE', 'BEPC', 'Baccalauréat']

export const MOBILE_MONEY_OPERATORS = {
  MTN: { id: 'mtn', label: 'MTN Mobile Money' },
  ORANGE: { id: 'orange', label: 'Orange Money' },
  AIRTEL: { id: 'airtel', label: 'Airtel Money' },
}

export const MOBILE_MONEY_OPERATOR_LABELS = {
  mtn: 'MTN Mobile Money',
  orange: 'Orange Money',
  airtel: 'Airtel Money',
}

export const PAGE_SIZE = 10

export const DASHBOARD_PATHS = {
  [ROLES.SUPER_ADMIN]: '/admin/dashboard',
  [ROLES.ADMIN]: '/admin/dashboard',
  [ROLES.TEACHER]: '/teacher/dashboard',
  [ROLES.PARENT]: '/parent/dashboard',
  [ROLES.STUDENT]: '/student/dashboard',
}
