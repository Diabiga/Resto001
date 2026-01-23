#!/bin/bash

# Script de migration vers Supabase
# Usage: ./scripts/migrate-to-supabase.sh

echo "🚀 Migration vers Supabase"
echo "=========================="
echo ""

# Vérifier que DATABASE_URL est configurée
if [ -z "$DATABASE_URL" ]; then
    echo "❌ Erreur: DATABASE_URL n'est pas définie"
    echo "   Veuillez configurer DATABASE_URL dans votre fichier .env"
    echo "   Utilisez POSTGRES_URL_NON_POOLING pour les migrations"
    exit 1
fi

echo "✅ DATABASE_URL configurée"
echo ""

# Générer le client Prisma
echo "📦 Génération du client Prisma..."
npm run db:generate

if [ $? -ne 0 ]; then
    echo "❌ Erreur lors de la génération du client Prisma"
    exit 1
fi

echo "✅ Client Prisma généré"
echo ""

# Créer les tables dans Supabase
echo "🗄️  Création des tables dans Supabase..."
npm run db:push

if [ $? -ne 0 ]; then
    echo "❌ Erreur lors de la création des tables"
    exit 1
fi

echo "✅ Tables créées dans Supabase"
echo ""

# Optionnel: Seed la base de données
read -p "Voulez-vous exécuter le seed de la base de données? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "🌱 Exécution du seed..."
    npm run db:seed
    
    if [ $? -ne 0 ]; then
        echo "⚠️  Erreur lors du seed (non bloquant)"
    else
        echo "✅ Seed terminé"
    fi
fi

echo ""
echo "🎉 Migration terminée avec succès!"
echo ""
echo "Prochaines étapes:"
echo "1. Vérifier les tables dans Supabase Dashboard"
echo "2. Configurer les variables d'environnement sur Vercel"
echo "3. Déployer votre application"
