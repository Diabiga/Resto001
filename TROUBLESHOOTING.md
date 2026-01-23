# Guide de Dépannage - Menu

## Problème : Le menu ne s'affiche pas

### Solutions étape par étape

#### 1. Vérifier que la base de données est initialisée

```bash
# Dans le dossier resto-saas
npm run db:generate
npm run db:push
npm run db:seed
```

#### 2. Vérifier que le fichier .env existe

Assurez-vous d'avoir un fichier `.env` à la racine du projet avec :

```env
DATABASE_URL="file:./dev.db"
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-change-in-production
```

#### 3. Vérifier que Prisma Client est généré

```bash
npm run db:generate
```

#### 4. Vérifier les données dans la base

Ouvrez Prisma Studio pour voir les données :

```bash
npm run db:studio
```

Vous devriez voir :
- Des catégories (Entrées, Plats, etc.)
- Des plats dans chaque catégorie

#### 5. Vérifier les logs du serveur

Lancez le serveur et regardez les erreurs dans la console :

```bash
npm run dev
```

Si vous voyez des erreurs Prisma, cela signifie que :
- La base de données n'est pas créée
- Le client Prisma n'est pas généré
- La connexion à la base de données échoue

#### 6. Réinitialiser complètement la base de données

Si rien ne fonctionne, supprimez et recréez la base :

```bash
# Supprimer l'ancienne base
rm prisma/dev.db

# Recréer la base
npm run db:push

# Ajouter les données de test
npm run db:seed
```

### Erreurs courantes

#### "PrismaClient is not configured"
Solution : `npm run db:generate`

#### "Can't reach database server"
Solution : Vérifiez que `DATABASE_URL` dans `.env` est correct

#### "Table does not exist"
Solution : `npm run db:push`

#### "No categories found"
Solution : `npm run db:seed`

### Vérification rapide

Exécutez cette commande pour vérifier que tout est en ordre :

```bash
# 1. Générer Prisma Client
npm run db:generate

# 2. Créer/Pousser le schéma
npm run db:push

# 3. Ajouter des données de test
npm run db:seed

# 4. Lancer le serveur
npm run dev
```

Ensuite, ouvrez http://localhost:3000/menu

Si le menu est vide, ouvrez http://localhost:3000/admin/login et connectez-vous pour ajouter des plats.

### Contact

Si le problème persiste, vérifiez :
1. Les logs du serveur (console)
2. Les logs du navigateur (F12 > Console)
3. Que toutes les dépendances sont installées : `npm install`



