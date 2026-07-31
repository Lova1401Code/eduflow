/**
 * Script de génération des données mock EduFlow
 * Exécuter: node scripts/generate-mock-data.js
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const outDir = path.join(__dirname, '../src/mock')

const unsplash = (id, w = 400) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`

const photos = {
  students: [
    'photo-1503676260728-1c00da094a0b',
    'photo-1529390079861-591de354faf5',
    'photo-1494790108377-be9c29b29330',
    'photo-1507003211169-0a1dd7228f2d',
    'photo-1539571696357-5a69c17a67c6',
    'photo-1524504388940-b1c1722653e1',
    'photo-1517841905240-472988babdf9',
    'photo-1534528741775-53994a69daeb',
  ],
  teachers: [
    'photo-1573496359142-b8d87734a5a2',
    'photo-1560250097-0b93528c311a',
    'photo-1472099645785-5658abf4ff4e',
    'photo-1580489944761-15a19d654956',
    'photo-1568602471122-7832951cc4c5',
    'photo-1594744803329-e58b31de8bf5',
    'photo-1551836022-d5d88e9218df',
    'photo-1544005313-94ddf0286df2',
  ],
  campus: [
    'photo-1562774053-701939374585',
    'photo-1523050854058-8df90110c9f1',
    'photo-1541339907198-e08756dedf3f',
    'photo-1497633762265-9d179a990aa6',
  ],
  classroom: [
    'photo-1580582932707-520aed937b7b',
    'photo-1509062522246-3755977927d7',
    'photo-1427504494785-3a9ca7044f45',
  ],
  lab: [
    'photo-1532094349884-543bc11b234d',
    'photo-1581092160562-40aa08e78837',
  ],
  event: [
    'photo-1523580494863-6f3031224c94',
    'photo-1511578314322-379afb476865',
  ],
  ceremony: [
    'photo-1627556704290-2b1f5853ff78',
    'photo-1523050854058-8df90110c9f1',
  ],
}

const firstNamesM = ['Hery', 'Tojo', 'Rija', 'Andry', 'Jean', 'Marc', 'Lucas', 'Thomas', 'Paul', 'David', 'Kevin', 'Nirina', 'Faly', 'Mamy', 'Eric']
const firstNamesF = ['Mialy', 'Voahirana', 'Sarobidy', 'Marie', 'Sophie', 'Emma', 'Julie', 'Claire', 'Nomena', 'Hasina', 'Lala', 'Aina', 'Fanja', 'Rova', 'Léa']
const lastNames = ['Rakoto', 'Razafy', 'Andriana', 'Ramanantsoa', 'Ravelo', 'Dupont', 'Martin', 'Rasolofo', 'Randriam', 'Rajaonarison', 'Bernard', 'Moreau', 'Rakotomalala', 'Andriamampianina', 'Ratsimba']
const cities = ['Antananarivo', 'Toamasina', 'Fianarantsoa', 'Antsirabe', 'Mahajanga', 'Toliara', 'Diego-Suarez']

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

function phone() {
  const n = String(Math.floor(1000000 + Math.random() * 9000000))
  return `+261 34 ${n.slice(0, 2)} ${n.slice(2, 5)} ${n.slice(5)}`
}

function id(prefix, i) {
  return `${prefix}-${String(i).padStart(3, '0')}`
}

const subjects = [
  { id: 'subj-001', name: 'Mathématiques', code: 'MATH', coefficient: 4, description: 'Algèbre, géométrie et analyse' },
  { id: 'subj-002', name: 'Physique', code: 'PHYS', coefficient: 3, description: 'Mécanique, électricité et optique' },
  { id: 'subj-003', name: 'Français', code: 'FRAN', coefficient: 4, description: 'Littérature, grammaire et expression écrite' },
  { id: 'subj-004', name: 'Anglais', code: 'ANGL', coefficient: 3, description: 'Communication et compréhension orale/écrite' },
  { id: 'subj-005', name: 'SVT', code: 'SVT', coefficient: 3, description: 'Sciences de la vie et de la Terre' },
  { id: 'subj-006', name: 'Histoire', code: 'HIST', coefficient: 2, description: 'Histoire de Madagascar et du monde' },
  { id: 'subj-007', name: 'Géographie', code: 'GEO', coefficient: 2, description: 'Géographie physique et humaine' },
  { id: 'subj-008', name: 'Informatique', code: 'INFO', coefficient: 2, description: 'Algorithmique et bureautique' },
]

const teachers = Array.from({ length: 20 }, (_, i) => {
  const gender = i % 3 === 0 ? 'F' : 'M'
  const firstName = gender === 'F' ? pick(firstNamesF) : pick(firstNamesM)
  const lastName = pick(lastNames)
  const subjectCount = 1 + (i % 2)
  const subjectIds = [subjects[i % subjects.length].id]
  if (subjectCount > 1) subjectIds.push(subjects[(i + 3) % subjects.length].id)
  return {
    id: id('tch', i + 1),
    firstName,
    lastName,
    gender,
    email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@eduflow.com`.replace(/[^a-z.@]/g, ''),
    phone: phone(),
    subjectIds,
    photo: unsplash(photos.teachers[i % photos.teachers.length]),
    bio: `Enseignant(e) expérimenté(e) spécialisé(e) dans l'accompagnement des élèves.`,
    hireDate: `201${i % 9}-0${(i % 9) + 1}-15`,
  }
})

// Override first teacher for demo login linkage
teachers[0] = {
  ...teachers[0],
  id: 'tch-001',
  firstName: 'Jean',
  lastName: 'Rakoto',
  email: 'teacher@eduflow.com',
  subjectIds: ['subj-001', 'subj-002'],
  photo: unsplash(photos.teachers[0]),
}

const classDefs = [
  { name: '6ème', level: 'Collège', room: 'Bâtiment A - Salle 12' },
  { name: '5ème', level: 'Collège', room: 'Bâtiment A - Salle 14' },
  { name: '4ème', level: 'Collège', room: 'Bâtiment B - Salle 21' },
  { name: '3ème', level: 'Collège', room: 'Bâtiment B - Salle 22' },
  { name: '2nde', level: 'Lycée', room: 'Bâtiment C - Salle 31' },
  { name: '1ère', level: 'Lycée', room: 'Bâtiment C - Salle 32' },
  { name: 'Terminale', level: 'Lycée', room: 'Bâtiment C - Salle 33' },
]

const classes = classDefs.map((c, i) => ({
  id: id('cls', i + 1),
  name: c.name,
  level: c.level,
  room: c.room,
  teacherId: teachers[i].id,
  capacity: 35,
}))

const students = Array.from({ length: 50 }, (_, i) => {
  const gender = i % 2 === 0 ? 'M' : 'F'
  const firstName = gender === 'M' ? firstNamesM[i % firstNamesM.length] : firstNamesF[i % firstNamesF.length]
  const lastName = lastNames[i % lastNames.length]
  const classId = classes[i % classes.length].id
  const statuses = ['actif', 'actif', 'actif', 'actif', 'inactif', 'diplômé']
  return {
    id: id('stu', i + 1),
    matricule: `EF-2026-${String(i + 1).padStart(3, '0')}`,
    firstName,
    lastName,
    gender,
    classId,
    phone: phone(),
    email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@student.eduflow.com`.replace(/[^a-z0-9.@]/g, ''),
    photo: unsplash(photos.students[i % photos.students.length]),
    status: statuses[i % statuses.length],
    birthDate: `${2005 + (i % 8)}-${String((i % 12) + 1).padStart(2, '0')}-${String((i % 28) + 1).padStart(2, '0')}`,
    address: `${10 + i} Rue de l'Indépendance, ${cities[i % cities.length]}`,
    enrolledAt: `2025-${String((i % 9) + 1).padStart(2, '0')}-01`,
  }
})

classes.forEach((c) => {
  c.studentCount = students.filter((s) => s.classId === c.id).length
})

const gradeTypes = ['devoir', 'interrogation', 'examen']
const grades = []
let g = 1
for (let s = 0; s < students.length; s++) {
  const student = students[s]
  const subjectSample = subjects.filter((_, idx) => (s + idx) % 2 === 0).slice(0, 4)
  subjectSample.forEach((subj, si) => {
    const type = gradeTypes[(s + si) % 3]
    const teacher = teachers.find((t) => t.subjectIds.includes(subj.id)) || teachers[0]
    grades.push({
      id: id('grd', g++),
      studentId: student.id,
      classId: student.classId,
      subjectId: subj.id,
      teacherId: teacher.id,
      type,
      score: Math.round((8 + Math.random() * 12) * 100) / 100,
      coefficient: type === 'examen' ? 3 : type === 'devoir' ? 2 : 1,
      date: `2026-${String((si % 6) + 1).padStart(2, '0')}-${String((s % 25) + 1).padStart(2, '0')}`,
      comment: '',
    })
  })
}

const users = [
  {
    id: 'usr-001',
    email: 'admin@eduflow.com',
    password: '123456',
    role: 'admin',
    firstName: 'Marie',
    lastName: 'Andriana',
    name: 'Marie Andriana',
    avatar: unsplash(photos.teachers[3]),
    phone: '+261 34 11 222 33',
    teacherId: null,
  },
  {
    id: 'usr-002',
    email: 'teacher@eduflow.com',
    password: '123456',
    role: 'teacher',
    firstName: 'Jean',
    lastName: 'Rakoto',
    name: 'Jean Rakoto',
    avatar: unsplash(photos.teachers[0]),
    phone: '+261 34 22 333 44',
    teacherId: 'tch-001',
  },
  {
    id: 'usr-003',
    email: 'superadmin@eduflow.com',
    password: '123456',
    role: 'super_admin',
    firstName: 'Admin',
    lastName: 'EduFlow',
    name: 'Admin EduFlow',
    avatar: unsplash(photos.teachers[1]),
    phone: '+261 34 00 111 22',
    teacherId: null,
  },
]

const news = [
  { title: 'Rentrée scolaire 2026 : un nouveau campus inauguré', excerpt: 'EduFlow Academy ouvre ses portes avec des infrastructures modernes à Antananarivo.', category: 'Institution' },
  { title: 'Résultats exceptionnels au Baccalauréat', excerpt: '95 % de réussite pour nos terminale, un record pour l\'établissement.', category: 'Résultats' },
  { title: 'Olympiades de mathématiques : 3 médailles d\'or', excerpt: 'Nos élèves brillent au concours national de mathématiques.', category: 'Concours' },
  { title: 'Journée portes ouvertes le 15 mars', excerpt: 'Venez découvrir nos filières, laboratoires et équipes pédagogiques.', category: 'Événement' },
  { title: 'Partenariat avec des universités européennes', excerpt: 'Des bourses d\'excellence pour nos meilleurs étudiants.', category: 'Partenariat' },
  { title: 'Nouveau laboratoire d\'informatique', excerpt: '40 postes équipés des dernières technologies pour la filière numérique.', category: 'Infrastructure' },
  { title: 'Semaine culturelle malgache', excerpt: 'Danses, chants et expositions pour célébrer notre patrimoine.', category: 'Culture' },
  { title: 'Atelier orientation professionnelle', excerpt: 'Des professionnels partagent leurs parcours avec les lycéens.', category: 'Orientation' },
  { title: 'Tournoi interscolaire de basket', excerpt: 'L\'équipe EduFlow remporte la finale régionale.', category: 'Sport' },
  { title: 'Formation continue des enseignants', excerpt: 'Un programme de pédagogie numérique lancé ce trimestre.', category: 'Pédagogie' },
  { title: 'Remise des diplômes 2025', excerpt: 'Une cérémonie émouvante pour célébrer la réussite de nos élèves.', category: 'Cérémonie' },
  { title: 'Club robotique : premier prototype', excerpt: 'Les élèves présentent leur robot autonome lors du salon STEM.', category: 'Innovation' },
].map((n, i) => ({
  id: id('news', i + 1),
  slug: n.title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
  title: n.title,
  excerpt: n.excerpt,
  content: `${n.excerpt}\n\nL'équipe pédagogique d'EduFlow Academy continue de s'investir pour offrir un environnement d'apprentissage stimulant et inclusif. Cet événement s'inscrit dans notre vision de former les leaders de demain à Madagascar.\n\nLes parents, élèves et partenaires sont invités à suivre nos actualités pour ne rien manquer des prochaines initiatives.`,
  category: n.category,
  date: `2026-${String((i % 6) + 1).padStart(2, '0')}-${String((i % 25) + 1).padStart(2, '0')}`,
  image: unsplash([...photos.campus, ...photos.classroom, ...photos.event][i % 9], 800),
  author: 'Communication EduFlow',
}))

const formations = [
  { id: 'form-001', name: 'Informatique', description: 'Développement web, bases de données et réseaux. Préparez-vous aux métiers du numérique.', duration: '3 ans', level: 'Bac+3', image: unsplash('photo-1516321318423-f06f85e504b3', 600), icon: 'Code' },
  { id: 'form-002', name: 'Gestion', description: 'Management, ressources humaines et pilotage de projets d\'entreprise.', duration: '2 ans', level: 'Bac+2', image: unsplash('photo-1454165804606-c3d57bc86b40', 600), icon: 'Briefcase' },
  { id: 'form-003', name: 'Marketing', description: 'Marketing digital, communication et stratégies commerciales.', duration: '2 ans', level: 'Bac+2', image: unsplash('photo-1460925895917-afdab827c52f', 600), icon: 'Megaphone' },
  { id: 'form-004', name: 'Comptabilité', description: 'Comptabilité générale, fiscalité et contrôle de gestion.', duration: '2 ans', level: 'Bac+2', image: unsplash('photo-1554224155-6726b3ff858f', 600), icon: 'Calculator' },
  { id: 'form-005', name: 'Langues', description: 'Anglais, français professionnel et initiation au malgache académique.', duration: '1 an', level: 'Certification', image: unsplash('photo-1456513080800-b6bbe0bb4ed1', 600), icon: 'Languages' },
]

const testimonials = [
  { id: 'tst-001', name: 'Voahirana R.', role: 'Parent d\'élève', content: 'EduFlow a transformé le suivi scolaire de mon fils. Les enseignants sont à l\'écoute et la plateforme est très claire.', avatar: unsplash(photos.students[2]) },
  { id: 'tst-002', name: 'Tojo M.', role: 'Ancien élève — Terminale S', content: 'Grâce à EduFlow Academy, j\'ai obtenu mon bac avec mention et une bourse pour poursuivre mes études.', avatar: unsplash(photos.students[0]) },
  { id: 'tst-003', name: 'Sophie Dupont', role: 'Enseignante de Français', content: 'L\'outil de gestion des notes et le suivi des classes me font gagner un temps précieux chaque semaine.', avatar: unsplash(photos.teachers[3]) },
]

const gallery = [
  { id: 'gal-001', title: 'Campus principal', category: 'campus', image: unsplash(photos.campus[0], 800) },
  { id: 'gal-002', title: 'Bibliothèque moderne', category: 'campus', image: unsplash(photos.campus[1], 800) },
  { id: 'gal-003', title: 'Cour centrale', category: 'campus', image: unsplash(photos.campus[2], 800) },
  { id: 'gal-004', title: 'Cours en classe', category: 'cours', image: unsplash(photos.classroom[0], 800) },
  { id: 'gal-005', title: 'Travail en groupe', category: 'cours', image: unsplash(photos.classroom[1], 800) },
  { id: 'gal-006', title: 'Amphithéâtre', category: 'cours', image: unsplash(photos.classroom[2], 800) },
  { id: 'gal-007', title: 'Laboratoire de sciences', category: 'laboratoires', image: unsplash(photos.lab[0], 800) },
  { id: 'gal-008', title: 'Labo informatique', category: 'laboratoires', image: unsplash(photos.lab[1], 800) },
  { id: 'gal-009', title: 'Journée portes ouvertes', category: 'événements', image: unsplash(photos.event[0], 800) },
  { id: 'gal-010', title: 'Conférence orientation', category: 'événements', image: unsplash(photos.event[1], 800) },
  { id: 'gal-011', title: 'Remise des diplômes', category: 'cérémonies', image: unsplash(photos.ceremony[0], 800) },
  { id: 'gal-012', title: 'Cérémonie de rentrée', category: 'cérémonies', image: unsplash(photos.ceremony[1], 800) },
  { id: 'gal-013', title: 'Étudiants en discussion', category: 'étudiants', image: unsplash(photos.students[1], 800) },
  { id: 'gal-014', title: 'Pause entre les cours', category: 'étudiants', image: unsplash(photos.students[3], 800) },
  { id: 'gal-015', title: 'Équipe sportive', category: 'étudiants', image: unsplash(photos.students[4], 800) },
]

const team = [
  { id: 'team-001', name: 'Dr. Ravelo Hasina', role: 'Directrice générale', photo: unsplash(photos.teachers[0], 400), bio: '20 ans d\'expérience dans l\'éducation privée à Madagascar.' },
  { id: 'team-002', name: 'Prof. Andry Martin', role: 'Directeur pédagogique', photo: unsplash(photos.teachers[1], 400), bio: 'Spécialiste des programmes collège et lycée.' },
  { id: 'team-003', name: 'Mme. Mialy Bernard', role: 'Responsable vie scolaire', photo: unsplash(photos.teachers[3], 400), bio: 'Accompagnement des élèves et relation parents.' },
  { id: 'team-004', name: 'M. Hery Dupont', role: 'Coordinateur scientifique', photo: unsplash(photos.teachers[2], 400), bio: 'Pilote les filières scientifiques et le laboratoire STEM.' },
]

const notifications = [
  { id: 'notif-001', title: 'Nouvel élève inscrit', message: 'Rakoto Hery a été inscrit en 2nde.', time: 'Il y a 10 min', read: false, type: 'student' },
  { id: 'notif-002', title: 'Nouvelle note ajoutée', message: 'Examen de Mathématiques — Terminale.', time: 'Il y a 1 h', read: false, type: 'grade' },
  { id: 'notif-003', title: 'Nouvel enseignant', message: 'Sophie Martin a rejoint l\'équipe.', time: 'Il y a 3 h', read: true, type: 'teacher' },
  { id: 'notif-004', title: 'Réunion pédagogique', message: 'Réunion prévue demain à 14h.', time: 'Hier', read: true, type: 'info' },
]

const dashboardStats = {
  enrollments: [
    { month: 'Août', count: 45 },
    { month: 'Sept', count: 120 },
    { month: 'Oct', count: 38 },
    { month: 'Nov', count: 25 },
    { month: 'Déc', count: 18 },
    { month: 'Jan', count: 32 },
    { month: 'Fév', count: 28 },
    { month: 'Mar', count: 41 },
    { month: 'Avr', count: 22 },
    { month: 'Mai', count: 15 },
    { month: 'Juin', count: 10 },
    { month: 'Juil', count: 8 },
  ],
  byLevel: [
    { level: '6ème', count: 7 },
    { level: '5ème', count: 7 },
    { level: '4ème', count: 8 },
    { level: '3ème', count: 7 },
    { level: '2nde', count: 7 },
    { level: '1ère', count: 7 },
    { level: 'Terminale', count: 7 },
  ],
  gender: [
    { name: 'Garçons', value: 25, fill: '#4f46e5' },
    { name: 'Filles', value: 25, fill: '#a78bfa' },
  ],
  recentActivity: [
    { id: 1, type: 'student', text: 'Nouvel élève inscrit : Mialy Razafy (3ème)', time: 'Il y a 15 min' },
    { id: 2, type: 'grade', text: 'Nouvelle note ajoutée : Physique — Examen', time: 'Il y a 45 min' },
    { id: 3, type: 'teacher', text: 'Nouvel enseignant : Claire Moreau', time: 'Il y a 2 h' },
    { id: 4, type: 'student', text: 'Mise à jour profil : Tojo Ramanantsoa', time: 'Il y a 4 h' },
    { id: 5, type: 'grade', text: 'Devoir de Français saisi pour la 1ère', time: 'Hier' },
  ],
}

const publicStats = {
  students: 1200,
  teachers: 75,
  rooms: 35,
  successRate: 95,
}

const assignments = []
{
  const pairs = [
    { teacher: 0, klass: 0, subj: 0 },
    { teacher: 0, klass: 0, subj: 1 },
    { teacher: 1, klass: 1, subj: 1 },
    { teacher: 1, klass: 1, subj: 4 },
    { teacher: 2, klass: 2, subj: 2 },
    { teacher: 3, klass: 3, subj: 3 },
    { teacher: 3, klass: 3, subj: 6 },
    { teacher: 4, klass: 4, subj: 4 },
    { teacher: 5, klass: 5, subj: 5 },
    { teacher: 5, klass: 5, subj: 0 },
    { teacher: 6, klass: 6, subj: 6 },
    { teacher: 8, klass: 0, subj: 0 },
    { teacher: 9, klass: 1, subj: 4 },
    { teacher: 7, klass: 2, subj: 7 },
    { teacher: 11, klass: 3, subj: 6 },
    { teacher: 12, klass: 4, subj: 4 },
    { teacher: 1, klass: 4, subj: 4 },
    { teacher: 13, klass: 5, subj: 0 },
    { teacher: 14, klass: 6, subj: 6 },
    { teacher: 10, klass: 2, subj: 2 },
  ]
  const perClass = new Map()
  pairs.forEach((p, i) => {
    let set = perClass.get(p.klass)
    if (!set) {
      set = new Set()
      perClass.set(p.klass, set)
    }
    const responsible = set.size === 0
    if (responsible) set.add(p.teacher)
    assignments.push({
      id: id('asg', i + 1),
      teacherId: id('tch', p.teacher + 1),
      classId: id('cls', p.klass + 1),
      subjectId: id('subj', p.subj + 1),
      isResponsible: responsible,
      createdAt: '2025-09-01T08:00:00.000Z',
    })
  })
}

const parentDefs = [
  { firstName: 'Soa', lastName: 'Rakoto', gender: 'F', email: 'parent@eduflow.com', occupation: 'Commerçante', students: [0, 1] },
  { firstName: 'Hasina', lastName: 'Razafy', gender: 'M', email: 'hasina.razafy@eduflow.com', occupation: 'Ingénieur', students: [2, 3] },
  { firstName: 'Mialy', lastName: 'Martin', gender: 'F', email: 'mialy.martin@eduflow.com', occupation: 'Enseignante', students: [6] },
  { firstName: 'Tojo', lastName: 'Andriana', gender: 'M', email: 'tojo.andriana@eduflow.com', occupation: 'Médecin', students: [9, 10] },
  { firstName: 'Fanja', lastName: 'Ravelo', gender: 'F', email: 'fanja.ravelo@eduflow.com', occupation: 'Avocate', students: [19] },
]
const parents = parentDefs.map((p, i) => ({
  id: id('par', i + 1),
  firstName: p.firstName,
  lastName: p.lastName,
  gender: p.gender,
  phone: phone(),
  email: p.email,
  photo: unsplash(photos.teachers[i % photos.teachers.length]),
  address: `${10 + i} Rue de l'Indépendance, ${cities[i % cities.length]}`,
  occupation: p.occupation,
  studentIds: p.students.map((s) => id('stu', s + 1)),
}))

const periods = [
  { id: 'S1', label: '1er semestre' },
  { id: 'S2', label: '2e semestre' },
]
const paymentStudents = [0, 1, 2, 3, 6, 9, 12, 14, 18, 20, 24, 27, 30, 35, 39]
const methods = ['espèces', 'mobile_money', 'virement', 'chèque']
const payments = paymentStudents.map((sIdx, i) => {
  const period = periods[i % periods.length]
  return {
    id: id('pay', i + 1),
    reference: `ECO-2026-${String(i + 1).padStart(4, '0')}`,
    studentId: id('stu', sIdx + 1),
    classId: students[sIdx].classId,
    periodId: period.id,
    periodLabel: period.label,
    amount: 450000,
    method: methods[i % methods.length],
    status: i % 4 === 3 ? 'en_attente' : 'payé',
    date: period.id === 'S1' ? `2025-09-${String((i % 25) + 1).padStart(2, '0')}` : `2026-02-${String((i % 25) + 1).padStart(2, '0')}`,
    note: '',
  }
})

const files = {
  'users.json': users,
  'students.json': students,
  'teachers.json': teachers,
  'classes.json': classes,
  'subjects.json': subjects,
  'grades.json': grades,
  'assignments.json': assignments,
  'parents.json': parents,
  'payments.json': payments,
  'news.json': news,
  'formations.json': formations,
  'testimonials.json': testimonials,
  'gallery.json': gallery,
  'team.json': team,
  'notifications.json': notifications,
  'dashboard-stats.json': dashboardStats,
  'public-stats.json': publicStats,
}

fs.mkdirSync(outDir, { recursive: true })
Object.entries(files).forEach(([name, data]) => {
  fs.writeFileSync(path.join(outDir, name), JSON.stringify(data, null, 2), 'utf8')
  console.log('Wrote', name, Array.isArray(data) ? `(${data.length})` : '')
})
console.log('Done. Grades:', grades.length)
