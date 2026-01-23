import { prisma } from '@/lib/prisma'
import { ReservationsManagement } from '@/components/admin/ReservationsManagement'

// Force dynamic rendering to prevent build-time prerendering and connection pool exhaustion
export const dynamic = 'force-dynamic'

export default async function ReservationsAdminPage() {
  const reservations = await prisma.reservation.findMany({
    include: {
      table: true,
    },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-playfair font-bold mb-8">Gestion des Réservations</h1>
      <ReservationsManagement reservations={reservations} />
    </div>
  )
}



