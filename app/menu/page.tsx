import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { MenuSection } from '@/components/menu/MenuSection'
import { prisma } from '@/lib/prisma'

export default async function MenuPage() {
  let categories: Array<{
    id: string
    name: string
    description: string | null
    slug: string
    image: string | null
    order: number
    isActive: boolean
    dishes: Array<{
      id: string
      name: string
      description: string | null
      price: number
      image: string | null
      ingredients: string | null
      allergens: string | null
      isAvailable: boolean
      isFeatured: boolean
      order: number
    }>
  }> = []
  
  try {
    categories = await prisma.category.findMany({
      where: { isActive: true },
      include: {
        dishes: {
          where: { isAvailable: true },
          orderBy: { order: 'asc' },
        },
      },
      orderBy: { order: 'asc' },
    })
  } catch (error) {
    console.error('Error fetching menu:', error)
    // En cas d'erreur, on continue avec un tableau vide
    categories = []
  }

  return (
    <div className="min-h-screen">
      <Header />
      <main className="pt-20">
        <div className="bg-gradient-to-b from-black to-gray-900 text-white py-20">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-5xl md:text-6xl font-playfair font-bold mb-4">
              Notre Menu
            </h1>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              Découvrez nos spécialités culinaires, des plats traditionnels aux créations modernes
            </p>
          </div>
        </div>
        <MenuSection categories={categories} />
      </main>
      <Footer />
    </div>
  )
}

