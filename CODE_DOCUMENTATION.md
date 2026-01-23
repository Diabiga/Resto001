# Documentation du Code - Restaurant Premium

## Structure du Projet

Ce projet est organisé en deux parties principales : **Backend** (API Routes) et **Frontend** (Composants React).

---

## 📁 BACKEND - API Routes

Les routes API sont situées dans `app/api/` et gèrent toute la logique métier et l'accès à la base de données.

### Structure des Routes API

```
app/api/
├── auth/              # Authentification NextAuth
├── orders/            # Gestion des commandes
├── reservations/      # Gestion des réservations
├── cart/              # Gestion des paniers
│   ├── [tableId]/     # Panier par table
│   └── session/       # Panier par session (livraison)
└── admin/             # Routes admin protégées
    ├── dishes/        # CRUD plats
    ├── categories/    # CRUD catégories
    ├── tables/        # CRUD tables
    └── reservations/  # Gestion réservations
```

### Conventions de Documentation Backend

Tous les fichiers API doivent commencer par :
```typescript
/**
 * ============================================================================
 * BACKEND - [Description du module]
 * ============================================================================
 * 
 * Description détaillée du module
 * 
 * Routes disponibles:
 * - GET /api/... - Description
 * - POST /api/... - Description
 * 
 * @module app/api/[path]/route
 */
```

Chaque fonction exportée doit avoir :
```typescript
/**
 * ============================================================================
 * BACKEND - [METHOD] /api/[route]
 * ============================================================================
 * 
 * Description de la fonction
 * 
 * @param {Type} param - Description
 * @returns {Promise<NextResponse>} Description
 * 
 * @example
 * GET /api/orders?status=PENDING
 */
```

---

## 🎨 FRONTEND - Composants React

Les composants React sont situés dans `components/` et gèrent l'interface utilisateur.

### Structure des Composants

```
components/
├── ui/                # Composants UI de base (shadcn)
├── layout/            # Header, Footer
├── home/              # Composants page d'accueil
├── menu/              # Composants menu
├── table/             # Composants commande à table
├── reservation/       # Composants réservation
├── admin/             # Composants admin
└── commander/         # Composants page commander
```

### Conventions de Documentation Frontend

Tous les composants doivent commencer par :
```typescript
/**
 * ============================================================================
 * FRONTEND - Composant [Nom]
 * ============================================================================
 * 
 * Description du composant et de son rôle
 * 
 * @module components/[path]/[Component]
 * @component
 */
```

Chaque fonction/méthode doit avoir :
```typescript
/**
 * ============================================================================
 * FRONTEND - Fonction: [nom]
 * ============================================================================
 * 
 * Description de la fonction
 * 
 * @param {Type} param - Description
 * @returns {Type} Description
 */
```

---

## 🔧 UTILITAIRES - Lib

Les fichiers utilitaires sont dans `lib/` et contiennent des fonctions réutilisables.

### Fichiers Utilitaires

- `lib/prisma.ts` - Client Prisma singleton
- `lib/auth.ts` - Configuration NextAuth
- `lib/email.ts` - Service d'envoi d'emails
- `lib/qrcode.ts` - Génération de QR codes

### Conventions de Documentation Utilitaires

```typescript
/**
 * ============================================================================
 * UTILITAIRE - [Nom du module]
 * ============================================================================
 * 
 * Description du module utilitaire
 * 
 * @module lib/[filename]
 */

/**
 * Description de la fonction
 * 
 * @param {Type} param - Description
 * @returns {Type} Description
 * 
 * @example
 * const result = functionName(param)
 */
```

---

## 📝 Types et Interfaces

Tous les types TypeScript doivent être documentés :

```typescript
/**
 * Interface pour [description]
 * 
 * @interface InterfaceName
 * @property {string} prop - Description
 */
interface InterfaceName {
  prop: string
}
```

---

## 🎯 Bonnes Pratiques

1. **Séparation Backend/Frontend** : Toujours utiliser les commentaires de section pour séparer clairement
2. **JSDoc** : Documenter toutes les fonctions exportées avec JSDoc
3. **Exemples** : Inclure des exemples d'utilisation quand c'est pertinent
4. **Types** : Documenter les paramètres et valeurs de retour
5. **Modules** : Utiliser `@module` pour identifier le chemin du fichier

---

## 🔍 Recherche de Code

Pour trouver rapidement du code :

- **Backend** : Chercher `BACKEND -` dans les commentaires
- **Frontend** : Chercher `FRONTEND -` dans les commentaires
- **Utilitaires** : Chercher `UTILITAIRE -` dans les commentaires

---

## 📚 Ressources

- [JSDoc Documentation](https://jsdoc.app/)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [Next.js Documentation](https://nextjs.org/docs)

