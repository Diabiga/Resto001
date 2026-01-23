'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Plus, Minus } from 'lucide-react'
import Image from 'next/image'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'

interface Dish {
  id: string
  name: string
  description: string | null
  price: number
  image: string | null
  ingredients: string | null
  allergens: string | null
}

interface Category {
  id: string
  name: string
  description: string | null
  slug: string
  dishes: Dish[]
}

interface MenuSectionProps {
  categories: Category[]
}

export function MenuSection({ categories }: MenuSectionProps) {
  const [cart, setCart] = useState<Record<string, number>>({})
  const [currentTableId, setCurrentTableId] = useState<string | null>(null)
  const router = useRouter()

  // Récupérer le tableId depuis localStorage et charger le panier
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedTableId = localStorage.getItem('currentTableId')
      if (storedTableId) {
        setCurrentTableId(storedTableId)
        loadCartFromTable(storedTableId)
      } else {
        // Charger le panier de session si pas de table
        const sessionId = localStorage.getItem('sessionId')
        if (sessionId) {
          loadCartFromSession(sessionId)
        }
      }
    }
  }, [])

  // Charger le panier depuis la base de données (table)
  const loadCartFromTable = async (tableId: string) => {
    try {
      const response = await fetch(`/api/cart/${tableId}`)
      if (response.ok) {
        const cartData = await response.json()
        const cartMap: Record<string, number> = {}
        cartData.cartItems?.forEach((item: any) => {
          cartMap[item.dish.id] = item.quantity
        })
        setCart(cartMap)
      }
    } catch (error) {
      console.error('Error loading cart:', error)
    }
  }

  // Charger le panier depuis la base de données (session)
  const loadCartFromSession = async (sessionId: string) => {
    try {
      const response = await fetch(`/api/cart/session/${sessionId}`)
      if (response.ok) {
        const cartData = await response.json()
        const cartMap: Record<string, number> = {}
        cartData.cartItems?.forEach((item: any) => {
          cartMap[item.dish.id] = item.quantity
        })
        setCart(cartMap)
      }
    } catch (error) {
      console.error('Error loading cart:', error)
    }
  }

  const addToCart = async (dishId: string, dishName: string) => {
    try {
      // Générer ou récupérer le sessionId
      let sessionId = localStorage.getItem('sessionId')
      if (!sessionId) {
        sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        localStorage.setItem('sessionId', sessionId)
      }

      // Si une table est sélectionnée, utiliser le panier de table, sinon utiliser le panier de session
      let response
      if (currentTableId) {
        response = await fetch(`/api/cart/${currentTableId}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            dishId,
            quantity: 1,
          }),
        })
      } else {
        response = await fetch(`/api/cart/session/${sessionId}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            dishId,
            quantity: 1,
          }),
        })
      }

      if (response.ok) {
        const cartData = await response.json()
        const cartMap: Record<string, number> = {}
        cartData.cartItems?.forEach((item: any) => {
          cartMap[item.dish.id] = item.quantity
        })
        setCart(cartMap)
        toast.success(`${dishName} ajouté au panier`)
        
        // Déclencher un événement personnalisé pour mettre à jour le header
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('cartUpdated'))
        }
      } else {
        throw new Error('Erreur lors de l\'ajout au panier')
      }
    } catch (error) {
      console.error('Error adding to cart:', error)
      toast.error('Erreur lors de l\'ajout au panier')
    }
  }

  const removeFromCart = async (dishId: string) => {
    try {
      const currentQuantity = cart[dishId] || 0
      const newQuantity = currentQuantity > 1 ? currentQuantity - 1 : 0

      // Si une table est sélectionnée, utiliser le panier de table, sinon utiliser le panier de session
      let sessionId = localStorage.getItem('sessionId')
      if (!sessionId) {
        sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        localStorage.setItem('sessionId', sessionId)
      }

      let response
      if (currentTableId) {
        response = await fetch(`/api/cart/${currentTableId}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            dishId,
            quantity: newQuantity,
          }),
        })
      } else {
        response = await fetch(`/api/cart/session/${sessionId}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            dishId,
            quantity: newQuantity,
          }),
        })
      }

      if (response.ok) {
        const cartData = await response.json()
        const cartMap: Record<string, number> = {}
        cartData.cartItems?.forEach((item: any) => {
          cartMap[item.dish.id] = item.quantity
        })
        setCart(cartMap)
        
        // Déclencher un événement personnalisé pour mettre à jour le header
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('cartUpdated'))
        }
      }
    } catch (error) {
      console.error('Error removing from cart:', error)
      toast.error('Erreur lors de la mise à jour du panier')
    }
  }

  if (!categories || categories.length === 0) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="text-center py-20">
          <h2 className="text-3xl font-playfair font-bold mb-4 text-gray-800">
            Menu en cours de préparation
          </h2>
          <p className="text-gray-600 mb-8">
            Notre menu sera bientôt disponible. Revenez plus tard !
          </p>
          <p className="text-sm text-gray-500">
            Si vous êtes administrateur, assurez-vous d'avoir initialisé la base de données avec{' '}
            <code className="bg-gray-100 px-2 py-1 rounded">npm run db:seed</code>
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-12">
      {categories.map((category) => (
        <div key={category.id} className="mb-16">
          <div className="text-center mb-8">
            <h2 className="text-4xl font-playfair font-bold mb-2">{category.name}</h2>
            {category.description && (
              <p className="text-gray-600">{category.description}</p>
            )}
          </div>

          {category.dishes && category.dishes.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {category.dishes.map((dish) => (
                <Card key={dish.id} className="overflow-hidden hover:shadow-lg transition-shadow flex flex-col">
                  {dish.image ? (
                    <div className="relative h-40 sm:h-48 w-full bg-gray-200">
                      <Image
                        src={dish.image}
                        alt={dish.name}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    </div>
                  ) : (
                    <div className="h-40 sm:h-48 w-full bg-gradient-to-br from-primary/20 to-gray-200 flex items-center justify-center">
                      <span className="text-gray-400 text-xs sm:text-sm">Image non disponible</span>
                    </div>
                  )}
                  <CardHeader className="flex-1">
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2">
                      <CardTitle className="text-lg sm:text-xl">{dish.name}</CardTitle>
                      <span className="text-xl sm:text-2xl font-bold text-primary">
                        {dish.price.toFixed(0)} FCFA
                      </span>
                    </div>
                    {dish.description && (
                      <CardDescription className="text-sm">{dish.description}</CardDescription>
                    )}
                  </CardHeader>
                  <CardContent className="flex-1 flex flex-col">
                    {dish.ingredients && (
                      <p className="text-xs sm:text-sm text-gray-600 mb-2">
                        <strong>Ingrédients:</strong> {dish.ingredients}
                      </p>
                    )}
                    {dish.allergens && (
                      <p className="text-xs text-orange-600 mb-4">
                        <strong>Allergènes:</strong> {dish.allergens}
                      </p>
                    )}
                    
                    <div className="flex items-center gap-2 mt-auto">
                      {cart[dish.id] ? (
                        <>
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => removeFromCart(dish.id)}
                            className="h-9 w-9"
                          >
                            <Minus className="w-4 h-4" />
                          </Button>
                          <span className="font-semibold w-8 text-center text-sm">
                            {cart[dish.id]}
                          </span>
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => addToCart(dish.id, dish.name)}
                            className="h-9 w-9"
                          >
                            <Plus className="w-4 h-4" />
                          </Button>
                        </>
                      ) : (
                        <Button
                          onClick={() => addToCart(dish.id, dish.name)}
                          className="w-full text-sm"
                        >
                          <Plus className="w-4 h-4 mr-2" />
                          Ajouter au panier
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              Aucun plat disponible dans cette catégorie pour le moment.
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

