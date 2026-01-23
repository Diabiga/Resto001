import { prisma } from '@/lib/prisma'
import { MenuManagement } from '@/components/admin/MenuManagement'

export default async function MenuAdminPage() {
  const categories = await prisma.category.findMany({
    include: {
      dishes: {
        orderBy: { order: 'asc' },
      },
    },
    orderBy: { order: 'asc' },
  })

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-playfair font-bold">Gestion du Menu</h1>
      </div>
      <MenuManagement categories={categories} />
    </div>
  )
}



