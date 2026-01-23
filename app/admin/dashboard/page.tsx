import { prisma } from '@/lib/prisma'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Calendar, ShoppingCart, Utensils, Users, TrendingUp, Clock, DollarSign } from 'lucide-react'
import { DashboardStats } from '@/components/admin/DashboardStats'
import { RecentActivity } from '@/components/admin/RecentActivity'

// Force dynamic rendering to prevent build-time prerendering and connection pool exhaustion
export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const [
    reservationsCount,
    reservationsToday,
    ordersCount,
    ordersToday,
    activeOrders,
    dishesCount,
    categoriesCount,
    tablesCount,
    usersCount,
    totalRevenue,
    revenueToday,
    recentReservations,
    recentOrders,
  ] = await Promise.all([
    prisma.reservation.count(),
    prisma.reservation.count({
      where: {
        date: {
          gte: new Date(new Date().setHours(0, 0, 0, 0)),
          lt: new Date(new Date().setHours(23, 59, 59, 999)),
        },
      },
    }),
    prisma.order.count(),
    prisma.order.count({
      where: {
        createdAt: {
          gte: new Date(new Date().setHours(0, 0, 0, 0)),
        },
      },
    }),
    prisma.order.count({
      where: {
        status: {
          in: ['PENDING', 'IN_KITCHEN', 'READY'],
        },
      },
    }),
    prisma.dish.count({ where: { isAvailable: true } }),
    prisma.category.count({ where: { isActive: true } }),
    prisma.table.count({ where: { isActive: true } }),
    prisma.user.count(),
    prisma.order.aggregate({
      where: {
        status: 'SERVED',
      },
      _sum: {
        total: true,
      },
    }),
    prisma.order.aggregate({
      where: {
        status: 'SERVED',
        createdAt: {
          gte: new Date(new Date().setHours(0, 0, 0, 0)),
        },
      },
      _sum: {
        total: true,
      },
    }),
    prisma.reservation.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { table: true },
    }),
    prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        table: true,
        orderItems: {
          include: { dish: true },
        },
      },
    }),
  ])

  // Sérialiser les dates pour les composants
  const serializedReservations = recentReservations.map(reservation => ({
    ...reservation,
    date: reservation.date.toISOString(),
    createdAt: reservation.createdAt.toISOString(),
    updatedAt: reservation.updatedAt.toISOString(),
  }))

  const serializedOrders = recentOrders.map(order => ({
    ...order,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
    orderItems: order.orderItems.map(item => ({
      ...item,
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
    })),
  }))

  const stats = [
    {
      title: 'Réservations totales',
      value: reservationsCount,
      change: reservationsToday,
      changeLabel: "Aujourd'hui",
      icon: Calendar,
      color: 'text-blue-500',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Commandes actives',
      value: activeOrders,
      change: ordersToday,
      changeLabel: "Aujourd'hui",
      icon: ShoppingCart,
      color: 'text-orange-500',
      bgColor: 'bg-orange-50',
    },
    {
      title: 'Plats disponibles',
      value: dishesCount,
      change: categoriesCount,
      changeLabel: 'Catégories',
      icon: Utensils,
      color: 'text-green-500',
      bgColor: 'bg-green-50',
    },
    {
      title: 'Tables actives',
      value: tablesCount,
      change: usersCount,
      changeLabel: 'Utilisateurs',
      icon: Users,
      color: 'text-purple-500',
      bgColor: 'bg-purple-50',
    },
    {
      title: 'Revenus totaux',
      value: `${(totalRevenue._sum.total || 0).toFixed(0)} FCFA`,
      change: revenueToday._sum.total || 0,
      changeLabel: "Aujourd'hui",
      icon: DollarSign,
      color: 'text-emerald-500',
      bgColor: 'bg-emerald-50',
    },
    {
      title: 'Commandes totales',
      value: ordersCount,
      change: activeOrders,
      changeLabel: 'Actives',
      icon: TrendingUp,
      color: 'text-indigo-500',
      bgColor: 'bg-indigo-50',
    },
  ]

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-playfair font-bold mb-2">Dashboard</h1>
        <p className="text-gray-600">Vue d'ensemble de votre restaurant</p>
      </div>

      <DashboardStats stats={stats} />
      <RecentActivity reservations={serializedReservations} orders={serializedOrders} />
    </div>
  )
}
