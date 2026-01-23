# Migration vers Supabase - Guide

## ✅ Modifications effectuées

### 1. Schéma Prisma
- ✅ Datasource changé de `sqlite` à `postgresql`
- ✅ Binary targets déjà configurés pour Vercel

### 2. Variables d'environnement
- ✅ Fichier `.env.example` créé avec toutes les variables Supabase
- ⚠️ **IMPORTANT** : Créer votre fichier `.env` local avec les valeurs réelles

## 📋 Étapes de migration

### Étape 1 : Configuration locale

1. **Créer le fichier `.env`** à partir de `.env.example` :
   ```bash
   cp .env.example .env
   ```

2. **Pour le développement local**, utiliser `POSTGRES_URL_NON_POOLING` :
   ```env
   DATABASE_URL="postgres://postgres.olbrtnfhnywfnupkogzd:AIfKF7DMAXDrf67p@aws-1-us-east-1.pooler.supabase.com:5432/postgres?sslmode=require"
   ```

### Étape 2 : Générer le client Prisma

```bash
npm run db:generate
```

### Étape 3 : Créer les tables dans Supabase

**Option A : Push direct (développement)**
```bash
npm run db:push
```

**Option B : Migrations (production recommandée)**
```bash
# Créer une migration initiale
npm run db:migrate -- --name init

# Appliquer les migrations en production
npm run db:migrate:deploy
```

### Étape 4 : Seed la base de données (optionnel)

```bash
npm run db:seed
```

### Étape 5 : Configuration Vercel

Dans le dashboard Vercel, ajouter ces variables d'environnement :

**Pour la production (avec connection pooling)** :
```
DATABASE_URL=postgres://postgres.olbrtnfhnywfnupkogzd:AIfKF7DMAXDrf67p@aws-1-us-east-1.pooler.supabase.com:6543/postgres?sslmode=require&pgbouncer=true
```

**Variables Supabase (toutes requises)** :
```
# Public (côté client)
NEXT_PUBLIC_SUPABASE_URL=https://olbrtnfhnywfnupkogzd.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9sYnJ0bmZobnl3Zm51cGtvZ3pkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjkxODIzNTMsImV4cCI6MjA4NDc1ODM1M30.pEz6zcHP0Z0EtpoVLyrHZzaVoZ7nS9MsCwRB4ogN3bY
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_GrpuDZBoQpjMvUh_vR65gA_FvO3n5EQ

# Service (côté serveur)
SUPABASE_URL=https://olbrtnfhnywfnupkogzd.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9sYnJ0bmZobnl3Zm51cGtvZ3pkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjkxODIzNTMsImV4cCI6MjA4NDc1ODM1M30.pEz6zcHP0Z0EtpoVLyrHZzaVoZ7nS9MsCwRB4ogN3bY
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9sYnJ0bmZobnl3Zm51cGtvZ3pkIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2OTE4MjM1MywiZXhwIjoyMDg0NzU4MzUzfQ.HSzcnjpQhH_McmJFNY1L0f9UMiZUN69It440SbkrOKI
SUPABASE_PUBLISHABLE_KEY=sb_publishable_GrpuDZBoQpjMvUh_vR65gA_FvO3n5EQ
SUPABASE_SECRET_KEY=sb_secret_FUhbPItC_vQkDQKmzxbpDg_1gMhFC_M
SUPABASE_JWT_SECRET=SUZrRxZKbfjgkvt3zLOMx4mqRnzt6DWDOJeD5W2m8G8gqOBmeQTd9LzgUgqTq/4KUCYCjNFKVF2VcUlBTcqDoQ==

# PostgreSQL Connection Strings
POSTGRES_URL=postgres://postgres.olbrtnfhnywfnupkogzd:AIfKF7DMAXDrf67p@aws-1-us-east-1.pooler.supabase.com:6543/postgres?sslmode=require&supa=base-pooler.x
POSTGRES_URL_NON_POOLING=postgres://postgres.olbrtnfhnywfnupkogzd:AIfKF7DMAXDrf67p@aws-1-us-east-1.pooler.supabase.com:5432/postgres?sslmode=require
POSTGRES_PRISMA_URL=postgres://postgres.olbrtnfhnywfnupkogzd:AIfKF7DMAXDrf67p@aws-1-us-east-1.pooler.supabase.com:6543/postgres?sslmode=require&pgbouncer=true
```

## 🔍 Différences SQLite vs PostgreSQL

### Compatibilité
- ✅ Tous les types utilisés sont compatibles
- ✅ Les relations fonctionnent de la même manière
- ✅ Les contraintes `@unique` et `@id` sont identiques

### Points d'attention
- ⚠️ **Connection pooling** : Utiliser `POSTGRES_PRISMA_URL` en production (port 6543)
- ⚠️ **Migrations** : Utiliser `POSTGRES_URL_NON_POOLING` pour les migrations (port 5432)
- ⚠️ **Transactions** : PostgreSQL supporte mieux les transactions complexes

## 🚀 Commandes utiles

```bash
# Générer le client Prisma
npm run db:generate

# Voir la base de données dans Prisma Studio
npm run db:studio

# Créer une nouvelle migration
npm run db:migrate -- --name nom_de_la_migration

# Appliquer les migrations en production
npm run db:migrate:deploy
```

## 📝 Notes importantes

1. **Connection Pooling** : Supabase utilise PgBouncer pour le pooling. Utilisez le port 6543 pour les requêtes normales et le port 5432 pour les migrations.

2. **Sécurité** : Ne jamais commiter le fichier `.env` avec les vraies clés API.

3. **Backup** : Avant de migrer, exporter vos données SQLite si vous avez des données importantes.

4. **Performance** : PostgreSQL est plus performant que SQLite pour les applications en production avec plusieurs utilisateurs simultanés.
