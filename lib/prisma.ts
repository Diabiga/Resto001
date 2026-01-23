/**
 * ============================================================================
 * UTILITAIRE - Client Prisma Singleton
 * ============================================================================
 * 
 * Configuration du client Prisma avec pattern singleton pour éviter
 * la création de multiples instances en développement (hot reload).
 * 
 * Le client est partagé globalement en développement et recréé en production.
 * 
 * @module lib/prisma
 */

import { PrismaClient } from '@prisma/client'

/**
 * Type pour le stockage global du client Prisma
 * Utilisé pour le pattern singleton en développement
 */
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

/**
 * Instance singleton du client Prisma
 * 
 * En développement: réutilise l'instance existante si disponible
 * En production: crée une nouvelle instance à chaque import
 * 
 * @constant {PrismaClient} prisma
 * @example
 * import { prisma } from '@/lib/prisma'
 * const users = await prisma.user.findMany()
 */
export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query'] : ['error'],
  })

// En développement, sauvegarder l'instance dans globalThis pour éviter les multiples instances
// En production (Vercel serverless), chaque fonction peut avoir sa propre instance
if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}



