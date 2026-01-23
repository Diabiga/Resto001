import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { DishDetail } from '@/components/menu/DishDetail'
import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'

export default async function DishPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const dish = await prisma.dish.findFirst({
    where: {
      slug: slug,
      isAvailable: true,
    },
    include: {
      category: true,
    },
  })

  if (!dish) {
    notFound()
  }

  return (
    <div className="min-h-screen">
      <Header />
      <main className="pt-20">
        <DishDetail dish={dish} />
      </main>
      <Footer />
    </div>
  )
}

