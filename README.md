# EduFlow — School Management System

Plateforme moderne de gestion scolaire destinée aux écoles privées, collèges, lycées et centres de formation à Madagascar.

## Stack

- React 19 + Vite (JavaScript)
- React Router
- Tailwind CSS v4
- Composants UI style shadcn (Radix UI)
- Recharts, Framer Motion, Lucide React, Sonner

## Démarrage

```bash
cd eduflow
npm install
npm run dev
```

Ouvrir [http://localhost:5173](http://localhost:5173).

## Comptes de démonstration

| Rôle | Email | Mot de passe |
|------|-------|--------------|
| Administrateur | admin@eduflow.com | 123456 |
| Enseignant | teacher@eduflow.com | 123456 |
| Super Admin | superadmin@eduflow.com | 123456 |

## Fonctionnalités

### Site public
- Accueil, À propos, Formations, Actualités (+ détail), Galerie (lightbox), Contact

### Administration (`/admin`)
- Dashboard avec statistiques et graphiques
- CRUD Élèves (50), Enseignants (20), Classes, Matières, Notes
- Calcul automatique des moyennes matière / générale
- Profil utilisateur

### Espace enseignant (`/teacher`)
- Dashboard personnalisé
- Mes classes (édition salle)
- Mes élèves (filtrés)
- Notes (CRUD filtré par affectations)
- Profil

## Architecture

```
src/
  components/   # UI + composants communs
  features/     # Auth guards, modules métier
  hooks/        # useAuth, pagination, debounce
  layouts/      # Public, Auth, Admin, Teacher
  mock/         # Données JSON locales
  pages/        # Pages par zone
  router/       # Routes
  services/     # Couche API mockée (setTimeout + localStorage)
  utils/        # Constantes, formatage, calculs notes
```

Les pages consomment uniquement `services/*`. Pour brancher un backend NestJS + PostgreSQL + Prisma plus tard, remplacez l'implémentation des services (garder les mêmes signatures).

Variable prévue : `VITE_API_URL` (vide = mode mock local).

## Scripts

| Commande | Description |
|----------|-------------|
| `npm run dev` | Serveur de développement |
| `npm run build` | Build production |
| `npm run preview` | Prévisualiser le build |
| `node scripts/generate-mock-data.js` | Régénérer les données mock |

## Notes

- Session simulée via `localStorage` (`eduflow_session`)
- Mutations CRUD persistées dans `localStorage` (seed depuis JSON au premier chargement)
- Rôles futurs préparés : Parent, Élève (`utils/constants.js`)
