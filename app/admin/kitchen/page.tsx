import { prisma } from '@/lib/prisma'
import { KitchenView } from '@/components/admin/KitchenView'

export default async function KitchenPage() {
  const orders = await prisma.order.findMany({
    where: {
      status: {
        in: ['PENDING', 'IN_KITCHEN', 'READY'],
      },
    },
    include: {
      table: true,
      orderItems: {
        include: {
          dish: true,
        },
      },
    },
    orderBy: [
      { status: 'asc' },
      { createdAt: 'asc' },
    ],
  })

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-playfair font-bold mb-8">Vue Cuisine</h1>
      <KitchenView orders={orders} />
    </div>
  )
}



