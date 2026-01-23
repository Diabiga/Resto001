import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { CommandSection } from '@/components/commander/CommandSection'
import { prisma } from '@/lib/prisma'

export default async function CommanderPage() {
  let tables: Array<{
    id: string
    number: number
    capacity: number
    isActive: boolean
  }> = []
  
  try {
    tables = await prisma.table.findMany({
      where: { isActive: true },
      orderBy: { number: 'asc' },
    })
  } catch (error) {
    console.error('Error fetching tables:', error)
  }

  return (
    <div className="min-h-screen">
      <Header />
      <main className="pt-20">
        <div className="bg-gradient-to-b from-black to-gray-900 text-white py-20">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-5xl md:text-6xl font-playfair font-bold mb-4">
              Commander
            </h1>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              Choisissez votre mode de commande : à table ou livraison à domicile
            </p>
          </div>
        </div>
        <CommandSection tables={tables} />
      </main>
      <Footer />
    </div>
  )
}



