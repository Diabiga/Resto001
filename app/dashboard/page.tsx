import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Calendar, ShoppingCart, Utensils, Users, TrendingUp, DollarSign } from 'lucide-react'
import { DashboardStats } from '@/components/admin/DashboardStats'
import { RecentActivity } from '@/components/admin/RecentActivity'
import Link from 'next/link'
import { LogoutButton } from '@/components/dashboard/LogoutButton'

// Force dynamic rendering to prevent build-time prerendering and connection pool exhaustion
export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/dashboard/login')
  }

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

  // #region agent log
  const sampleOrder = recentOrders[0] ? {
    id: recentOrders[0].id,
    orderType: recentOrders[0].orderType,
    hasTable: recentOrders[0].table !== null,
    tableValue: recentOrders[0].table
  } : null;
  fetch('http://127.0.0.1:7243/ingest/2656f2d6-bd44-4bad-bb49-b64e227fdf43',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/dashboard/page.tsx:96',message:'RecentOrders data structure',data:{ordersCount:recentOrders.length,ordersWithTable:recentOrders.filter(o=>o.table!==null).length,ordersWithoutTable:recentOrders.filter(o=>o.table===null).length,sampleOrder:sampleOrder},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
  // #endregion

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
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-black text-white border-b border-gray-800">
        <div className="container mx-auto px-4 py-3 md:py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-lg md:text-2xl font-playfair font-bold text-primary">
              Dashboard Restaurant
            </h1>
            <div className="flex items-center gap-2 md:gap-4">
              <Link href="/admin/dashboard" className="text-white hover:text-primary transition-colors text-sm md:text-base">
                <span className="hidden sm:inline">Admin Panel</span>
                <span className="sm:hidden">Admin</span>
              </Link>
              <LogoutButton />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-4 md:py-8">
        <div className="mb-6 md:mb-8">
          <h2 className="text-2xl md:text-4xl font-playfair font-bold mb-2">Dashboard</h2>
          <p className="text-sm md:text-base text-gray-600">Vue d'ensemble de votre restaurant</p>
        </div>

        <DashboardStats stats={stats} />
        {/* #region agent log */}
        {(()=>{fetch('http://127.0.0.1:7243/ingest/2656f2d6-bd44-4bad-bb49-b64e227fdf43',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/dashboard/page.tsx:183',message:'Before RecentActivity render',data:{ordersType:typeof recentOrders,ordersLength:recentOrders.length,firstOrderTable:recentOrders[0]?.table,firstOrderTableType:typeof recentOrders[0]?.table},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});return null;})()}
        {/* #endregion */}
        <RecentActivity reservations={recentReservations} orders={recentOrders} />
      </main>
    </div>
  )
}

