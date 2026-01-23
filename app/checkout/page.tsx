'use client'

import { useState, useEffect } from 'react'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ShoppingCart, MapPin, Phone, Mail, User } from 'lucide-react'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'

interface Dish {
  id: string
  name: string
  price: number
}

interface CartItem {
  dish: Dish
  quantity: number
}

export default function CheckoutPage() {
  const [cart, setCart] = useState<CartItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [sessionId, setSessionId] = useState<string | null>(null)
  const router = useRouter()

  // Formulaire de livraison
  const [formData, setFormData] = useState({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    deliveryAddress: '',
  })

  // Générer ou récupérer le sessionId
  useEffect(() => {
    if (typeof window !== 'undefined') {
      let id = localStorage.getItem('sessionId')
      if (!id) {
        id = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        localStorage.setItem('sessionId', id)
      }
      setSessionId(id)
      loadCart(id)
    }
  }, [])

  const loadCart = async (id: string) => {
    try {
      setIsLoading(true)
      const response = await fetch(`/api/cart/session/${id}`)
      if (response.ok) {
        const cartData = await response.json()
        const items: CartItem[] = cartData.cartItems?.map((item: any) => ({
          dish: item.dish,
          quantity: item.quantity,
        })) || []
        setCart(items)
      }
    } catch (error) {
      console.error('Error loading cart:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const getTotal = () => {
    return cart.reduce((sum, item) => sum + item.dish.price * item.quantity, 0)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (cart.length === 0) {
      toast.error('Votre panier est vide')
      return
    }

    if (!formData.customerName || formData.customerName.trim().length < 2) {
      toast.error('Veuillez saisir votre nom (minimum 2 caractères)')
      return
    }

    if (!formData.customerPhone || formData.customerPhone.trim().length < 8) {
      toast.error('Veuillez saisir un numéro de téléphone valide')
      return
    }

    if (!formData.deliveryAddress || formData.deliveryAddress.trim().length < 10) {
      toast.error('Veuillez saisir une adresse de livraison complète')
      return
    }

    setIsSubmitting(true)
    try {
      const orderItems = cart.map((item) => ({
        dishId: item.dish.id,
        quantity: item.quantity,
        price: item.dish.price,
      }))

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customerName: formData.customerName.trim(),
          customerPhone: formData.customerPhone.trim(),
          customerEmail: formData.customerEmail.trim() || null,
          deliveryAddress: formData.deliveryAddress.trim(),
          orderType: 'DELIVERY',
          items: orderItems,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || 'Erreur lors de la commande')
      }

      const newOrder = await response.json()
      
      // Vider le panier
      if (sessionId) {
        await fetch(`/api/cart/session/${sessionId}`, {
          method: 'DELETE',
        })
      }

      toast.success('Commande passée avec succès !')
      router.push(`/order-confirmation?orderId=${newOrder.order.id}`)
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Une erreur est survenue'
      toast.error(errorMessage)
      console.error(error)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen">
        <Header />
        <main className="pt-20 flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-gray-600">Chargement du panier...</p>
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
          <h1 className="text-3xl md:text-4xl font-playfair font-bold mb-8 text-center">
            Finaliser votre commande
          </h1>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Formulaire de livraison */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="w-5 h-5" />
                    Informations de livraison
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <label htmlFor="customerName" className="block text-sm font-medium mb-2">
                        Nom complet *
                      </label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <Input
                          id="customerName"
                          type="text"
                          placeholder="Votre nom"
                          value={formData.customerName}
                          onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                          className="pl-10"
                          required
                          minLength={2}
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="customerPhone" className="block text-sm font-medium mb-2">
                        Téléphone *
                      </label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <Input
                          id="customerPhone"
                          type="tel"
                          placeholder="+225 XX XX XX XX XX"
                          value={formData.customerPhone}
                          onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                          className="pl-10"
                          required
                          minLength={8}
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="customerEmail" className="block text-sm font-medium mb-2">
                        Email (optionnel)
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <Input
                          id="customerEmail"
                          type="email"
                          placeholder="votre@email.com"
                          value={formData.customerEmail}
                          onChange={(e) => setFormData({ ...formData, customerEmail: e.target.value })}
                          className="pl-10"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="deliveryAddress" className="block text-sm font-medium mb-2">
                        Adresse de livraison *
                      </label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
                        <textarea
                          id="deliveryAddress"
                          placeholder="Rue, quartier, ville..."
                          value={formData.deliveryAddress}
                          onChange={(e) => setFormData({ ...formData, deliveryAddress: e.target.value })}
                          className="w-full px-10 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary min-h-[100px]"
                          required
                          minLength={10}
                        />
                      </div>
                    </div>

                    <Button
                      type="submit"
                      className="w-full"
                      disabled={isSubmitting || cart.length === 0}
                    >
                      {isSubmitting ? 'Traitement...' : 'Passer la commande'}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>

            {/* Récapitulatif du panier */}
            <div>
              <Card className="sticky top-24">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ShoppingCart className="w-5 h-5" />
                    Récapitulatif ({cart.length} article{cart.length > 1 ? 's' : ''})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {cart.length === 0 ? (
                    <p className="text-gray-500 text-center py-4">Votre panier est vide</p>
                  ) : (
                    <>
                      <div className="space-y-3 max-h-[400px] overflow-y-auto">
                        {cart.map((item) => (
                          <div key={item.dish.id} className="flex justify-between items-start border-b pb-3">
                            <div className="flex-1">
                              <p className="font-medium text-sm">{item.dish.name}</p>
                              <p className="text-xs text-gray-500">
                                {item.dish.price.toFixed(0)} FCFA x {item.quantity}
                              </p>
                            </div>
                            <p className="font-semibold text-sm">
                              {(item.dish.price * item.quantity).toFixed(0)} FCFA
                            </p>
                          </div>
                        ))}
                      </div>
                      <div className="pt-4 border-t">
                        <div className="flex justify-between items-center">
                          <span className="text-lg font-semibold">Total:</span>
                          <span className="text-2xl font-bold text-primary">
                            {getTotal().toFixed(0)} FCFA
                          </span>
                        </div>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}

