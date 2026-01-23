# Architecture Technique - Restaurant Premium

## Vue d'ensemble

L'application est construite avec **Next.js 16** utilisant l'**App Router**, permettant un rendu côté serveur (SSR) et côté client (CSR) optimisé.

## Structure des Dossiers

```
resto-saas/
├── app/                          # App Router de Next.js
│   ├── (public)/                 # Routes publiques
│   │   ├── page.tsx             # Page d'accueil
│   │   ├── menu/                # Pages menu
│   │   ├── reservation/         # Page réservation
│   │   ├── table/[tableId]/     # Commande via QR code
│   │   └── blog/                # Blog/Événements
│   ├── admin/                   # Routes admin (protégées)
│   │   ├── login/               # Page de connexion
│   │   ├── dashboard/           # Dashboard principal
│   │   ├── menu/                # Gestion menu
│   │   ├── reservations/        # Gestion réservations
│   │   ├── tables/              # Gestion tables
│   │   └── orders/              # Gestion commandes
│   └── api/                     # Routes API
│       ├── auth/                # NextAuth
│       ├── reservations/        # API réservations
│       ├── orders/              # API commandes
│       └── admin/               # API admin
├── components/                   # Composants React
│   ├── ui/                      # Composants UI de base (shadcn)
│   ├── layout/                  # Header, Footer
│   ├── home/                    # Composants page d'accueil
│   ├── menu/                    # Composants menu
│   ├── reservation/             # Composants réservation
│   ├── table/                   # Composants commande
│   ├── admin/                   # Composants admin
│   └── blog/                    # Composants blog
├── lib/                          # Utilitaires et helpers
│   ├── prisma.ts                # Client Prisma singleton
│   ├── auth.ts                  # Configuration NextAuth
│   ├── email.ts                 # Service d'envoi d'emails
│   ├── qrcode.ts                # Génération QR codes
│   └── utils.ts                 # Fonctions utilitaires
├── prisma/                       # Prisma ORM
│   ├── schema.prisma            # Schéma de base de données
│   └── seed.ts                 # Données de test
└── types/                        # Types TypeScript
    └── next-auth.d.ts          # Types NextAuth étendus
```

## Flux de Données

### 1. Interface Publique

```
Utilisateur → Page Next.js (SSR) → Composants React → API Routes → Prisma → SQLite
```

- **Pages publiques**: Rendu serveur pour le SEO
- **Composants interactifs**: Client-side avec React hooks
- **API Routes**: Endpoints REST pour les actions (réservation, commande)

### 2. Interface Admin

```
Admin → Login → NextAuth → Session → Protected Routes → API Routes → Prisma → SQLite
```

- **Authentification**: NextAuth.js avec credentials provider
- **Protection**: Middleware et composants ProtectedRoute
- **Session**: JWT stocké côté client

## Base de Données

### Schéma Prisma

```prisma
User (admin/staff)
├── id, email, password, name, role

Table (tables du restaurant)
├── id, number, qrCode, capacity, isActive

Category (catégories menu)
├── id, name, slug, description, image, order

Dish (plats)
├── id, name, slug, description, price, image
├── ingredients, allergens, isAvailable
└── categoryId → Category

Reservation
├── id, name, email, phone, guests
├── date, time, message, status
└── tableId → Table (optionnel)

Order (commandes)
├── id, status, total, notes
└── tableId → Table

OrderItem (articles commande)
├── id, quantity, price, notes
├── orderId → Order
└── dishId → Dish
```

### Relations

- **Category → Dish**: One-to-Many
- **Table → Order**: One-to-Many
- **Table → Reservation**: One-to-Many (optionnel)
- **Order → OrderItem**: One-to-Many
- **Dish → OrderItem**: One-to-Many

## Authentification

### NextAuth.js Configuration

- **Provider**: Credentials (email/password)
- **Strategy**: JWT
- **Session**: Stockée côté client
- **Protection**: Middleware sur routes `/admin/*`

### Rôles

- **ADMIN**: Accès complet
- **STAFF**: Accès limité (peut être étendu)

## API Routes

### Publiques

- `POST /api/reservations` - Créer une réservation
- `GET /api/reservations` - Liste des réservations
- `POST /api/orders` - Créer une commande
- `GET /api/orders/[orderId]` - Détails d'une commande
- `PATCH /api/orders/[orderId]` - Mettre à jour le statut

### Admin (Protégées)

- `PATCH /api/admin/reservations/[id]` - Mettre à jour réservation
- `PATCH /api/admin/dishes/[id]` - Mettre à jour plat
- `DELETE /api/admin/dishes/[id]` - Supprimer plat

## Services Externes

### Resend (Emails)

- **Utilisation**: Confirmation de réservation
- **Configuration**: Variable d'environnement `RESEND_API_KEY`
- **Template**: HTML personnalisé dans `lib/email.ts`

### QR Code

- **Génération**: Bibliothèque `qrcode`
- **Format**: Data URL (base64)
- **URL**: `/table/[tableId]` pour chaque table

## Sécurité

### Mesures Implémentées

1. **Authentification**: NextAuth.js avec bcrypt pour les mots de passe
2. **Validation**: Zod pour valider les données d'entrée
3. **Protection CSRF**: Intégrée dans NextAuth
4. **Protection Routes**: Middleware et composants ProtectedRoute
5. **SQL Injection**: Prisma ORM protège contre les injections SQL

### Recommandations Production

- Utiliser HTTPS
- Configurer CORS correctement
- Limiter les tentatives de connexion
- Utiliser des variables d'environnement sécurisées
- Activer la validation stricte des types

## Performance

### Optimisations

- **SSR**: Pages publiques rendues côté serveur
- **Code Splitting**: Automatique avec Next.js
- **Images**: Optimisation avec next/image (à configurer)
- **Database**: Index sur les champs fréquemment recherchés

### À Améliorer

- Cache des requêtes fréquentes
- Pagination pour les listes longues
- Lazy loading des composants
- Service Worker pour le mode offline

## Déploiement

### Recommandations

1. **Base de données**: PostgreSQL en production
2. **Stockage images**: Cloudinary ou AWS S3
3. **Emails**: Resend ou SendGrid
4. **Hosting**: Vercel (recommandé) ou autre plateforme
5. **CDN**: Pour les assets statiques

### Variables d'Environnement Production

```env
DATABASE_URL=postgresql://...
NEXTAUTH_URL=https://votre-domaine.com
NEXTAUTH_SECRET=secret-super-securise
RESEND_API_KEY=re_...
```

## Évolutions Futures

### Fonctionnalités Possibles

- Système de paiement en ligne
- Notifications push
- Application mobile (React Native)
- Système de fidélité
- Gestion des stocks
- Rapports avancés
- Multi-restaurants
- Intégration avec systèmes de caisse

### Améliorations Techniques

- Tests unitaires et d'intégration
- CI/CD pipeline
- Monitoring et logging
- Cache Redis
- WebSockets pour les mises à jour en temps réel
- GraphQL API (optionnel)



