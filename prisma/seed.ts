import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Créer un utilisateur admin
  const hashedPassword = await bcrypt.hash('admin123', 10)
  const admin = await prisma.user.upsert({
    where: { email: 'admin@restaurant.com' },
    update: {},
    create: {
      email: 'admin@restaurant.com',
      password: hashedPassword,
      name: 'Administrateur',
      role: 'ADMIN',
    },
  })
  console.log('✅ Admin user created:', admin.email)

  // Créer un utilisateur de test "soro" avec mot de passe "12345"
  const hashedTestPassword = await bcrypt.hash('12345', 10)
  const testUser = await prisma.user.upsert({
    where: { email: 'soro@restaurant.com' },
    update: {
      password: hashedTestPassword,
      name: 'soro',
      role: 'ADMIN',
    },
    create: {
      email: 'soro@restaurant.com',
      password: hashedTestPassword,
      name: 'soro',
      role: 'ADMIN',
    },
  })
  console.log('✅ Test user created: username=soro, password=12345')

  // Créer des tables
  const tables = []
  for (let i = 1; i <= 10; i++) {
    const table = await prisma.table.upsert({
      where: { number: i },
      update: {},
      create: {
        number: i,
        qrCode: `table-${i}-qr-${Date.now()}`,
        capacity: i <= 5 ? 4 : i <= 8 ? 6 : 8,
        isActive: true,
      },
    })
    tables.push(table)
  }
  console.log(`✅ Created ${tables.length} tables`)

  // Créer des catégories
  const categories = [
    {
      name: 'Entrées',
      slug: 'entrees',
      description: 'Nos délicieuses entrées',
      order: 1,
    },
    {
      name: 'Plats Principaux',
      slug: 'plats-principaux',
      description: 'Nos spécialités',
      order: 2,
    },
    {
      name: 'Spécialités Africaines',
      slug: 'specialites-africaines',
      description: 'Saveurs authentiques de la Côte d\'Ivoire',
      order: 3,
    },
    {
      name: 'Grillades',
      slug: 'grillades',
      description: 'Viandes grillées à la perfection',
      order: 4,
    },
    {
      name: 'Desserts',
      slug: 'desserts',
      description: 'Pour terminer en douceur',
      order: 5,
    },
    {
      name: 'Boissons',
      slug: 'boissons',
      description: 'Rafraîchissements et boissons chaudes',
      order: 6,
    },
  ]

  const createdCategories = []
  for (const cat of categories) {
    const category = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    })
    createdCategories.push(category)
  }
  console.log(`✅ Created ${createdCategories.length} categories`)

  // Créer des plats d'exemple
  const dishes = [
    {
      name: 'Salade César',
      slug: 'salade-cesar',
      description: 'Salade fraîche avec poulet grillé',
      price: 3500,
      categoryId: createdCategories[0].id,
      order: 1,
    },
    {
      name: 'Soupe à l\'oignon',
      slug: 'soupe-oignon',
      description: 'Soupe traditionnelle',
      price: 2500,
      categoryId: createdCategories[0].id,
      order: 2,
    },
    {
      name: 'Poulet Braisé',
      slug: 'poulet-braise',
      description: 'Poulet mariné et grillé, accompagné de riz et plantain',
      price: 5500,
      categoryId: createdCategories[2].id,
      order: 1,
    },
    {
      name: 'Attiéké Poisson',
      slug: 'attieke-poisson',
      description: 'Attiéké avec poisson grillé et légumes',
      price: 4500,
      categoryId: createdCategories[2].id,
      order: 2,
    },
    {
      name: 'Alloco',
      slug: 'alloco',
      description: 'Plantains frits avec sauce piquante',
      price: 2000,
      categoryId: createdCategories[2].id,
      order: 3,
    },
    {
      name: 'Entrecôte Grillée',
      slug: 'entrecote-grillee',
      description: 'Entrecôte de bœuf, frites et salade',
      price: 8500,
      categoryId: createdCategories[3].id,
      order: 1,
    },
    {
      name: 'Tiramisu',
      slug: 'tiramisu',
      description: 'Dessert italien classique',
      price: 3000,
      categoryId: createdCategories[4].id,
      order: 1,
    },
    {
      name: 'Coca-Cola',
      slug: 'coca-cola',
      description: 'Boisson gazeuse',
      price: 1500,
      categoryId: createdCategories[5].id,
      order: 1,
    },
    {
      name: 'Jus de Bissap',
      slug: 'jus-bissap',
      description: 'Jus naturel de bissap',
      price: 2000,
      categoryId: createdCategories[5].id,
      order: 2,
    },
  ]

  for (const dish of dishes) {
    await prisma.dish.upsert({
      where: { slug: dish.slug },
      update: {},
      create: dish,
    })
  }
  console.log(`✅ Created ${dishes.length} dishes`)

  console.log('✨ Seeding completed!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

