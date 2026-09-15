# EduFlow — Cahier des charges

## Prototype fonctionnel de gestion scolaire pour écoles privées à Madagascar

---

## 1. Contexte et présentation du projet

EduFlow est un **système de gestion scolaire** destiné aux écoles privées, collèges, lycées et centres de formation à Madagascar.

Aujourd'hui, la gestion quotidienne d'une école repose souvent sur :
- des cahiers et registres papier ;
- des fichiers Excel dispersés ;
- des communications par appels et SMS manuels ;
- une trésorerie (écolage) suivie sans vue claire des impayés.

EduFlow propose une **plateforme unique et moderne** qui centralise toute la vie de l'établissement : inscriptions, admissions, élèves, enseignants, notes, bulletins, absences, paiements et communication avec les familles.

**État actuel du projet :** un **prototype entièrement fonctionnel** (interface réelle, parcours complets, données de démonstration) est déjà développé et prêt à être présenté aux écoles. Il sert à **valider le besoin, montrer le produit et trouver le premier client**.

---

## 2. Objectif de ce document

Ce cahier des charges a pour objectif de **trouver le premier client** (une école pilote) :

1. **Démontrer** le prototype aux écoles et recueillir leurs réactions ;
2. **Valider les fonctionnalités** réellement utiles sur le terrain ;
3. **Déclencher le développement de la version réelle** : dès qu'une école se déclare intéressée, le projet est codé en version définitive, sur mesure pour ses besoins.

> **Principe clé :** le prototype prouve la valeur ; la version réelle est construite à partir du retour de l'école pilote, pour répondre à un besoin confirmé plutôt qu'à des hypothèses.

---

## 3. Public cible

- Écoles privées (primaire, collège, lycée) ;
- Centres de formation et instituts ;
- Établissements gérés par une direction et plusieurs enseignants ;
- Écoles souhaitant moderniser leur image et leur communication avec les parents.

Le périmètre de l'école pilote reste **ouvert** : toute école intéressée à Madagascar peut candidater.

---

## 4. Description fonctionnelle

### 4.1 Site public de l'école

Vitrine moderne de l'établissement, modifiable sans compétence technique :
- Page d'accueil, présentation (À propos), équipe et organisation ;
- Formations, niveaux, filières et séries ;
- Actualités avec pages de détail, galerie photo, vie scolaire ;
- FAQ, calendrier scolaire, téléchargements (fiches, documents) ;
- Page Contact et formulaire de contact.

### 4.2 Inscriptions et admissions en ligne

- **Inscription en ligne des parents** avec code de liaison à l'école ;
- **Candidature en ligne des élèves** (niveau, série, coordonnées) ;
- Gestion des dossiers de candidature par l'administration : en attente / admis / refusé ;
- **Conversion d'un candidat admis en élève** avec création automatique de son compte de connexion ;
- **Activation de compte en ligne** pour les élèves admis (mot de passe temporaire, changement forcé à la première connexion) ;
- **Fiche d'inscription téléchargeable (PDF)** pour l'archivage papier ;
- Respect de la vie privée : les coordonnées des candidats ne sont pas exposées publiquement (RGPD).

### 4.3 Administration générale

- **Tableau de bord** avec statistiques réelles de l'école (élèves, enseignants, salles, taux de réussite) et graphiques ;
- Gestion complète des **élèves** (fiches, statuts : actif / inactif / diplômé) ;
- Gestion des **enseignants**, des **classes** et des **matières** ;
- **Notes** avec coefficients par matière : calcul automatique des moyennes par matière et générale ;
- **Bulletins** générés automatiquement sur toute l'année, rattachés à la période scolaire ;
- **Emploi du temps**, gestion des **devoirs** (consignes, dates limites, soumissions des élèves) ;
- Gestion des **absences** avec justificatifs (ex. certificat médical téléversé) et validation ;
- Gestion de la **discipline** (sanctions, avertissements, suivi) ;
- Gestion des **utilisateurs** et des **rôles** (super admin, admin, enseignant, parent, élève) ;
- **Paramètres de l'école** (frais, périodes scolaires, configuration académique) ;
- **Résultats aux examens officiels** (CEPE, BEPC, Baccalauréat) et taux de réussite.

### 4.4 Paiements et écolage

- **Frais d'inscription liés automatiquement à l'écolage** : génération des échéances attendues pour l'année ;
- Paiements par **mobile money** (MTN Mobile Money, Orange Money, Airtel Money) avec référence de transaction et validation ;
- **Réconciliation automatique** des paiements ;
- **Solde par élève** et statut de paiement en retard ;
- **Reçu d'écolage imprimable (PDF)** remis aux familles ;
- **Relances automatiques** (email / SMS) pour les soldes en retard ;
- Tableau de bord des paiements et de la trésorerie.

### 4.5 Espace enseignant

- Tableau de bord personnalisé ;
- Mes classes et mes élèves (filtrés) ;
- Saisie des **notes** limitée à ses matières et classes ;
- Suivi des **absences** et justification des élèves ;
- Création et suivi des **devoirs** ;
- **Emploi du temps**, badge d'accès, profil.

### 4.6 Espace élève

- Tableau de bord personnel ;
- **Notes, moyennes et bulletins** consultables en ligne ;
- **Emploi du temps**, **devoirs à faire** et soumission ;
- **Absences** et justification ;
- Badge d'élève, profil.

### 4.7 Espace parent

- Tableau de bord par enfant ;
- **Notes, bulletins et absences** de l'enfant en temps réel ;
- **Devoirs** de l'enfant et suivi ;
- **Paiements de l'écolage** en ligne et reçus ;
- Notifications de l'école.

### 4.8 Communication et notifications

- **Notifications par email et SMS** (inscriptions, paiements, relances, absences, actualités) — simulées dans le prototype avec **journal des communications** consultable par l'administration ;
- **Messagerie interne** entre l'école, les parents, les élèves et les enseignants ;
- Notifications au sein de la plateforme.

---

## 5. Bénéfices pour les écoles

| Bénéfice | Description |
|----------|-------------|
| **Gain de temps** | Fini la double saisie papier/Excel : une seule plateforme pour tout. |
| **Recouvrement de l'écolage** | Suivi des impayés en temps réel, reçus PDF, relances automatiques : la trésorerie s'améliore. |
| **Transparence pour les parents** | Les familles suivent les notes, bulletins, absences et paiements de leur enfant en ligne. |
| **Image moderne** | Site vitrine professionnel + inscription en ligne : l'école se démarque et attire de nouveaux élèves. |
| **Décisions éclairées** | Statistiques réelles (effectifs, taux de réussite, paiements) pour la direction. |
| **Moins de paperasse** | Fiches PDF, reçus, bulletins générés automatiquement. |
| **Préparation aux examens officiels** | Suivi des résultats CEPE / BEPC / Bac et taux de réussite. |
| **Sécurité et confidentialité** | Données centralisées, accès par rôle, coordonnées des candidats protégées. |

---

## 6. Démarche commerciale — trouver le premier client

### 6.1 Prospection ciblée

- Démarcher les écoles privées de la région (contact direct, réseau d'enseignants et de directions) ;
- S'appuyer sur les communautés de parents et de chefs d'établissement ;
- Proposer une **démonstration** courte et concrète du prototype (15 à 30 minutes).

### 6.2 Démonstration du prototype

Le prototype permet de montrer **en réel** les parcours clés :
- la visite du site public de l'école ;
- une inscription en ligne d'un parent / élève ;
- l'admission et la création du compte ;
- la saisie de notes et la génération d'un bulletin ;
- un paiement mobile money et son reçu PDF ;
- une relance de paiement en retard ;
- la consultation côté parent.

### 6.3 Offre pilote

- Proposer à l'école intéressée un **déploiement pilote** (période d'essai réelle) ;
- Recueillir son **retour terrain** : fonctionnalités utilisées, manquantes, à simplifier ;
- L'engagement de l'école pilote **déclenche le développement de la version réelle**.

### 6.4 Exploitation du retour terrain

- Prioriser les évolutions selon les besoins réels exprimés par l'école ;
- Le premier client devient **référence** pour convaincre les suivants.

---

## 7. Plan de la version réelle (déclenchée au 1er client)

Une fois une école intéressée, la version définitive est développée :

**Ce qui change par rapport au prototype :**
- **Vraies données** : base de données serveur au lieu des données locales de démonstration ;
- **Vraie sécurité** : authentification robuste, mots de passe chiffrés, sauvegardes régulières ;
- **Multi-utilisateurs réels** : l'école, les enseignants, les parents et les élèves se connectent simultanément ;
- **Envois réels** : emails et SMS effectifs (au lieu de la simulation) ;
- **Personnalisation** : adaptation aux procédures et aux besoins de l'école pilote.

**Phases de développement :**
1. **Cadrage** — réunions avec l'école, recensement des besoins précis, validation du périmètre ;
2. **Développement** — par modules (authentification → administration → paiements → espaces parent/élève) ;
3. **Recette** — l'école teste sur ses vraies données et valide ;
4. **Déploiement et formation** — mise en service, formation de la direction et des enseignants ;
5. **Accompagnement** — support et évolutions après la mise en service.

---

## 8. Critères de succès

- **Signature d'une école pilote** intéressée par le prototype ;
- Mise en service de la **version réelle** avec les données de l'école ;
- **Adoption réelle** : les enseignants, parents et élèves utilisent la plateforme au quotidien ;
- **Retour terrain exploité** : nouvelles fonctionnalités développées à partir des demandes de l'école ;
- Capacité à **présenter l'école pilote comme référence** pour démarcher d'autres établissements.

---

## 9. Annexe

- **Nom du projet :** EduFlow
- **Statut actuel :** prototype fonctionnel avec données de démonstration
- **Public visé :** écoles privées, collèges, lycées et centres de formation à Madagascar
- **Objectif immédiat :** trouver le premier client et développer ensuite la version réelle sur mesure

*Contact : à compléter.*