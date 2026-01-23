# Restaurant Premium - Application Web Complète

**Project ID:** `bc-6acef646-3e92-4b28-b983-d3902fa38163`

Application web complète et professionnelle pour un restaurant, pensée pour les réalités africaines (Côte d'Ivoire). L'application combine un site vitrine, une plateforme de réservation, une gestion des tables via QR code et un espace administrateur.

## 🎯 Fonctionnalités

### Interface Publique
- ✅ Page d'accueil premium avec présentation du restaurant
- ✅ Menu complet avec catégories (Entrées, Plats, Spécialités africaines, Grillades, Desserts, Boissons)
- ✅ Fiches détaillées des plats (image, description, ingrédients, allergènes, prix)
- ✅ Réservation de table en ligne avec confirmation email
- ✅ Commande via QR code à scanner sur chaque table
- ✅ Suivi des commandes en temps réel (en attente → en cuisine → prêt → servi)
- ✅ Contact direct WhatsApp et appel téléphonique
- ✅ Page Blog/Événements avec menu du jour

### Tableau de Bord Admin
- ✅ Authentification sécurisée (admin/staff)
- ✅ Dashboard avec statistiques
- ✅ CRUD complet pour le menu (plats, catégories)
- ✅ Gestion des réservations
- ✅ Gestion des tables avec génération de QR codes
- ✅ Suivi des commandes en temps réel
- ✅ Statistiques internes

## 🛠️ Stack Technique

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS 4
- **UI Components:** shadcn/ui
- **Database:** Prisma ORM + SQLite (développement)
- **Authentication:** NextAuth.js
- **Email:** Resend
- **QR Code:** qrcode library
- **Forms:** React Hook Form + Zod

## 📦 Installation

### Prérequis
- Node.js 18+ 
- npm ou yarn

### Étapes

1. **Cloner le projet et installer les dépendances**
```bash
cd resto-saas
npm install
```

2. **Configurer les variables d'environnement**
Créez un fichier `.env` à la racine du projet :
```env
# Database
DATABASE_URL="file:./dev.db"

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-change-in-production

# Resend (pour les emails)
RESEND_API_KEY=your-resend-api-key

# WhatsApp (optionnel)
NEXT_PUBLIC_WHATSAPP_NUMBER=+2250000000000
NEXT_PUBLIC_PHONE_NUMBER=+2250000000000
NEXT_PUBLIC_EMAIL=contact@restaurant.com
NEXT_PUBLIC_ADDRESS=Abidjan, Côte d'Ivoire
```

3. **Initialiser la base de données**
```bash
# Générer le client Prisma
npm run db:generate

# Créer la base de données et les tables
npm run db:push

# Remplir la base de données avec des données de test
npm run db:seed
```

4. **Lancer le serveur de développement**
```bash
npm run dev
```

5. **Ouvrir l'application**
- Site public: [http://localhost:3000](http://localhost:3000)
- Admin: [http://localhost:3000/admin/login](http://localhost:3000/admin/login)
  - Email: `admin@restaurant.com`
  - Mot de passe: `admin123`

## 📁 Structure du Projet

```
resto-saas/
├── app/                    # Pages Next.js (App Router)
│   ├── admin/              # Pages admin
│   ├── api/                # Routes API
│   ├── menu/               # Pages menu
│   ├── reservation/        # Page réservation
│   ├── table/              # Pages commande via QR
│   └── blog/               # Page blog/événements
├── components/             # Composants React
│   ├── admin/            # Composants admin
│   ├── home/              # Composants page d'accueil
│   ├── layout/            # Header, Footer
│   ├── menu/              # Composants menu
│   ├── reservation/       # Composants réservation
│   ├── table/             # Composants commande
│   └── ui/                # Composants UI (shadcn)
├── lib/                    # Utilitaires
│   ├── auth.ts            # Configuration NextAuth
│   ├── prisma.ts          # Client Prisma
│   ├── email.ts           # Envoi d'emails
│   └── qrcode.ts          # Génération QR codes
├── prisma/                 # Schéma Prisma
│   ├── schema.prisma      # Schéma de base de données
│   └── seed.ts            # Données de test
└── types/                  # Types TypeScript
```

## 🗄️ Base de Données

### Modèles Prisma

- **User**: Administrateurs et staff
- **Table**: Tables du restaurant avec QR codes
- **Category**: Catégories du menu
- **Dish**: Plats du menu
- **Reservation**: Réservations de tables
- **Order**: Commandes
- **OrderItem**: Articles des commandes

### Commandes Prisma

```bash
# Générer le client Prisma
npm run db:generate

# Pousser les changements vers la DB
npm run db:push

# Ouvrir Prisma Studio (interface graphique)
npm run db:studio

# Remplir avec des données de test
npm run db:seed
```

## 🚀 Déploiement

### Variables d'environnement à configurer en production

- `DATABASE_URL`: URL de la base de données (PostgreSQL recommandé)
- `NEXTAUTH_URL`: URL de votre application
- `NEXTAUTH_SECRET`: Clé secrète pour NextAuth
- `RESEND_API_KEY`: Clé API Resend pour les emails
- Variables `NEXT_PUBLIC_*` pour les informations de contact

### Recommandations

- Utiliser PostgreSQL en production (au lieu de SQLite)
- Configurer un service de stockage d'images (Cloudinary, AWS S3)
- Configurer un service d'emails (Resend, SendGrid)
- Activer HTTPS
- Configurer un CDN pour les assets statiques

## 📝 Scripts Disponibles

- `npm run dev` - Lancer le serveur de développement
- `npm run build` - Construire pour la production
- `npm run start` - Lancer le serveur de production
- `npm run lint` - Linter le code
- `npm run db:generate` - Générer le client Prisma
- `npm run db:push` - Pousser le schéma vers la DB
- `npm run db:studio` - Ouvrir Prisma Studio
- `npm run db:seed` - Remplir la DB avec des données de test

## 🎨 Design

- **Palette de couleurs:** Noir, Blanc, Doré (#d4af37)
- **Typographie:** Inter (sans-serif) + Playfair Display (titres)
- **Style:** Moderne, haut de gamme, élégant
- **Responsive:** Mobile-first

## 📧 Emails

Les emails de confirmation de réservation sont envoyés via Resend. Configurez votre clé API dans `.env`.

## 🔐 Sécurité

- Authentification sécurisée avec NextAuth.js
- Mots de passe hashés avec bcrypt
- Protection des routes admin
- Validation des données avec Zod

## 📄 Licence

Ce projet est privé.

## 👥 Support

Pour toute question ou problème, contactez l'équipe de développement.
