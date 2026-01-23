import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { TableOrder } from '@/components/table/TableOrder'
import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'

export default async function TablePage({
  params,
}: {
  params: Promise<{ tableId: string }>
}) {
  const { tableId } = await params
  const table = await prisma.table.findUnique({
    where: { id: tableId },
    include: {
      orders: {
        where: {
          status: {
            in: ['PENDING', 'IN_KITCHEN', 'READY'],
          },
        },
        include: {
          orderItems: {
            include: {
              dish: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 1,
      },
    },
  })

  if (!table) {
    notFound()
  }

  const categories = await prisma.category.findMany({
    where: { isActive: true },
    include: {
      dishes: {
        where: { isAvailable: true },
        orderBy: { order: 'asc' },
      },
    },
    orderBy: { order: 'asc' },
  })

  return (
    <div className="min-h-screen">
      <Header />
      <main className="pt-20">
        <div className="bg-gradient-to-b from-primary/20 to-white py-12">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-4xl md:text-5xl font-playfair font-bold mb-2">
              Table {table.number}
            </h1>
            <p className="text-lg text-gray-600">
              Commandez directement depuis votre table
            </p>
          </div>
        </div>
        <TableOrder table={table} categories={categories} />
      </main>
      <Footer />
    </div>
  )
}

