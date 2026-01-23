'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { CheckCircle, Package, MapPin, Phone } from 'lucide-react'
import Link from 'next/link'

// Désactiver le pré-rendu pour cette page car elle utilise useSearchParams
export const dynamic = 'force-dynamic'

interface OrderItem {
  id: string
  dish: {
    id: string
    name: string
    price: number
  }
  quantity: number
  price: number
}

interface Order {
  id: string
  customerName: string
  customerPhone: string | null
  deliveryAddress: string | null
  orderType: string
  status: string
  total: number
  orderItems: OrderItem[]
}

function OrderConfirmationContent() {
  const searchParams = useSearchParams()
  const orderId = searchParams.get('orderId')
  const [order, setOrder] = useState<Order | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (orderId) {
      fetchOrder(orderId)
    } else {
      setIsLoading(false)
    }
  }, [orderId])

  const fetchOrder = async (id: string) => {
    try {
      const response = await fetch(`/api/orders/${id}`)
      if (response.ok) {
        const orderData = await response.json()
        setOrder(orderData)
      }
    } catch (error) {
      console.error('Error fetching order:', error)
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen">
        <Header />
        <main className="pt-20 flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-gray-600">Chargement...</p>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  if (!order) {
    return (
      <div className="min-h-screen">
        <Header />
        <main className="pt-20 flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <p className="text-gray-600">Commande non trouvée</p>
            <Link href="/" className="text-primary hover:underline mt-4 inline-block">
              Retour à l'accueil
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <Header />
      <main className="pt-20 pb-12">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-8">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h1 className="text-3xl md:text-4xl font-playfair font-bold mb-2">
                Commande confirmée !
              </h1>
              <p className="text-gray-600">
                Votre commande a été enregistrée avec succès
              </p>
            </div>

            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Détails de la commande</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500">Numéro de commande</p>
                  <p className="font-semibold">{order.id}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Statut</p>
                  <p className="font-semibold capitalize">{order.status.toLowerCase()}</p>
                </div>
              </CardContent>
            </Card>

            {order.orderType === 'DELIVERY' && (
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="w-5 h-5" />
                    Informations de livraison
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-500">Nom</p>
                    <p className="font-semibold">{order.customerName}</p>
                  </div>
                  {order.customerPhone && (
                    <div>
                      <p className="text-sm text-gray-500">Téléphone</p>
                      <p className="font-semibold">{order.customerPhone}</p>
                    </div>
                  )}
                  {order.deliveryAddress && (
                    <div>
                      <p className="text-sm text-gray-500">Adresse de livraison</p>
                      <p className="font-semibold">{order.deliveryAddress}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="w-5 h-5" />
                  Articles commandés
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {order.orderItems.map((item) => (
                    <div key={item.id} className="flex justify-between items-start border-b pb-3">
                      <div className="flex-1">
                        <p className="font-medium">{item.dish.name}</p>
                        <p className="text-sm text-gray-500">
                          {item.price.toFixed(0)} FCFA x {item.quantity}
                        </p>
                      </div>
                      <p className="font-semibold">
                        {(item.price * item.quantity).toFixed(0)} FCFA
                      </p>
                    </div>
                  ))}
                </div>
                <div className="pt-4 border-t mt-4">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-semibold">Total:</span>
                    <span className="text-2xl font-bold text-primary">
                      {order.total.toFixed(0)} FCFA
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="text-center space-y-4">
              <p className="text-gray-600">
                {order.orderType === 'DELIVERY' 
                  ? 'Votre commande sera préparée et livrée à l\'adresse indiquée.'
                  : 'Votre commande sera préparée et servie à votre table.'}
              </p>
              <div className="flex gap-4 justify-center">
                <Link href="/menu">
                  <Button variant="outline">Continuer les achats</Button>
                </Link>
                <Link href="/">
                  <Button>Retour à l'accueil</Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default function OrderConfirmationPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen">
        <Header />
        <main className="pt-20 flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-gray-600">Chargement...</p>
          </div>
        </main>
        <Footer />
      </div>
    }>
      <OrderConfirmationContent />
    </Suspense>
  )
}