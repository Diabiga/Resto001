import { prisma } from '@/lib/prisma'
import { TablesManagement } from '@/components/admin/TablesManagement'

// Force dynamic rendering to prevent build-time prerendering and connection pool exhaustion
export const dynamic = 'force-dynamic'

export default async function TablesAdminPage() {
  const tables = await prisma.table.findMany({
    orderBy: { number: 'asc' },
  })

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-playfair font-bold mb-8">Gestion des Tables</h1>
      <TablesManagement tables={tables} />
    </div>
  )
}



