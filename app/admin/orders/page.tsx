import { prisma } from '@/lib/prisma'
import { OrdersManagement } from '@/components/admin/OrdersManagement'

// Force dynamic rendering to prevent build-time prerendering and connection pool exhaustion
export const dynamic = 'force-dynamic'

export default async function OrdersAdminPage() {
  const orders = await prisma.order.findMany({
    include: {
      table: true,
      orderItems: {
        include: {
          dish: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  })

  // Sérialiser les dates pour le client
  const serializedOrders = orders.map(order => ({
    ...order,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
    orderItems: order.orderItems.map(item => ({
      ...item,
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
    })),
  }))

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-playfair font-bold mb-8">Gestion des Commandes</h1>
      <OrdersManagement orders={serializedOrders} />
    </div>
  )
}



