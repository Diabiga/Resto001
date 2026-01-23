/**
 * ============================================================================
 * UTILITAIRE - Configuration NextAuth
 * ============================================================================
 * 
 * Configuration de l'authentification NextAuth.js pour l'application.
 * Utilise un provider Credentials avec vérification email/username et mot de passe.
 * 
 * Fonctionnalités:
 * - Authentification par email ou username
 * - Hashage des mots de passe avec bcrypt
 * - Sessions JWT
 * - Protection des routes admin
 * 
 * @module lib/auth
 */

import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import { prisma } from './prisma'
import bcrypt from 'bcryptjs'

/**
 * Configuration NextAuth pour l'authentification
 * 
 * @constant {NextAuthOptions} authOptions
 */
export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        username: { label: 'Username', type: 'text' },
        password: { label: 'Password', type: 'password' },
        email: { label: 'Email', type: 'email' },
      },
      /**
       * Fonction d'autorisation pour valider les credentials
       * 
       * @param {Object} credentials - Credentials de connexion
       * @param {string} [credentials.username] - Nom d'utilisateur
       * @param {string} [credentials.email] - Email
       * @param {string} credentials.password - Mot de passe
       * @returns {Promise<Object|null>} Utilisateur si authentifié, null sinon
       */
      async authorize(credentials) {
        if (!credentials?.password) {
          return null
        }

        // Support pour username ou email
        const identifier = credentials.username || credentials.email
        if (!identifier) {
          return null
        }

        // Chercher par email d'abord
        let user = await prisma.user.findUnique({
          where: { email: identifier },
        })

        // Si pas trouvé par email, chercher par nom
        if (!user) {
          user = await prisma.user.findFirst({
            where: { name: identifier },
          })
        }

        if (!user) {
          return null
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password,
          user.password
        )

        if (!isPasswordValid) {
          return null
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role
        token.id = user.id
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string
        session.user.role = token.role as string
      }
      return session
    },
  },
  pages: {
    signIn: '/dashboard/login',
  },
  session: {
    strategy: 'jwt',
  },
  secret: process.env.NEXTAUTH_SECRET,
}

