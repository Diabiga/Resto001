import { prisma } from '@/lib/prisma'
import { UsersManagement } from '@/components/admin/UsersManagement'

export default async function UsersAdminPage() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-playfair font-bold mb-8">Gestion des Utilisateurs</h1>
      <UsersManagement users={users} />
    </div>
  )
}



