/**
 * ============================================================================
 * FRONTEND - Composant TableOrder
 * ============================================================================
 * 
 * Composant React client-side pour gérer les commandes depuis une table.
 * Permet aux clients de:
 * - Voir le menu par catégories
 * - Ajouter/retirer des plats du panier
 * - Passer une commande
 * - Suivre le statut de leur commande en temps réel
 * 
 * Le panier est synchronisé avec la base de données via l'API /api/cart/[tableId]
 * 
 * @module components/table/TableOrder
 * @component
 */

'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Plus, Minus, ShoppingCart, Clock, ChefHat, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'

interface Dish {
  id: string
  name: string
  description: string | null
  price: number
  image: string | null
}

interface Category {
  id: string
  name: string
  dishes: Dish[]
}

interface OrderItem {
  id: string
  dish: Dish
  quantity: number
  price: number
}

interface Order {
  id: string
  status: string
  orderItems: OrderItem[]
}

interface TableOrderProps {
  table: {
    id: string
    number: number
    orders: Order[]
  }
  categories: Category[]
}

/**
 * ============================================================================
 * FRONTEND - Composant TableOrder
 * ============================================================================
 * 
 * Composant principal pour la commande à table.
 * 
 * @param {TableOrderProps} props - Propriétés du composant
 * @param {Object} props.table - Informations sur la table (id, number, orders)
 * @param {Array<Category>} props.categories - Liste des catégories avec leurs plats
 * 
 * @returns {JSX.Element} Interface de commande avec menu et panier
 */
export function TableOrder({ table, categories }: TableOrderProps) {
  const [cart, setCart] = useState<Record<string, { dish: Dish; quantity: number }>>({})
  const [currentOrder, setCurrentOrder] = useState<Order | null>(
    table.orders[0] || null
  )
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [customerName, setCustomerName] = useState('')
  const [isLoadingCart, setIsLoadingCart] = useState(true)

  /**
   * ============================================================================
   * FRONTEND - useEffect: Chargement du panier
   * ============================================================================
   * 
   * Charge le panier depuis la base de données au montage du composant.
   * Le panier est converti en format local pour l'affichage.
   */
  useEffect(() => {
    const loadCart = async () => {
      try {
        setIsLoadingCart(true)
        const response = await fetch(`/api/cart/${table.id}`)
        if (response.ok) {
          const cartData = await response.json()
          // Convertir les données du panier en format local
          const cartMap: Record<string, { dish: Dish; quantity: number }> = {}
          cartData.cartItems.forEach((item: any) => {
            cartMap[item.dish.id] = {
              dish: item.dish,
              quantity: item.quantity,
            }
          })
          setCart(cartMap)
        }
      } catch (error) {
        console.error('Error loading cart:', error)
      } finally {
        setIsLoadingCart(false)
      }
    }
    loadCart()
  }, [table.id])

  /**
   * ============================================================================
   * FRONTEND - Fonction: addToCart
   * ============================================================================
   * 
   * Ajoute un plat au panier via l'API backend.
   * Met à jour le panier local après succès.
   * 
   * @param {Dish} dish - Le plat à ajouter au panier
   * @returns {Promise<void>}
   */
  const addToCart = async (dish: Dish) => {
    try {
      const response = await fetch(`/api/cart/${table.id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          dishId: dish.id,
          quantity: 1,
        }),
      })

      if (response.ok) {
        const cartData = await response.json()
        // Mettre à jour le panier local avec les données de la base
        const cartMap: Record<string, { dish: Dish; quantity: number }> = {}
        cartData.cartItems.forEach((item: any) => {
          cartMap[item.dish.id] = {
            dish: item.dish,
            quantity: item.quantity,
          }
        })
        setCart(cartMap)
        toast.success(`${dish.name} ajouté au panier`)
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
      const currentQuantity = cart[dishId]?.quantity || 0
      const newQuantity = currentQuantity > 1 ? currentQuantity - 1 : 0

      const response = await fetch(`/api/cart/${table.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          dishId,
          quantity: newQuantity,
        }),
      })

      if (response.ok) {
        const cartData = await response.json()
        // Mettre à jour le panier local avec les données de la base
        const cartMap: Record<string, { dish: Dish; quantity: number }> = {}
        cartData.cartItems.forEach((item: any) => {
          cartMap[item.dish.id] = {
            dish: item.dish,
            quantity: item.quantity,
          }
        })
        setCart(cartMap)
      } else {
        throw new Error('Erreur lors de la mise à jour du panier')
      }
    } catch (error) {
      console.error('Error removing from cart:', error)
      toast.error('Erreur lors de la mise à jour du panier')
    }
  }

  const getCartTotal = () => {
    return Object.values(cart).reduce(
      (total, item) => total + item.dish.price * item.quantity,
      0
    )
  }

  const getCartItemCount = () => {
    return Object.values(cart).reduce((count, item) => count + item.quantity, 0)
  }

  const handleSubmitOrder = async () => {
    if (Object.keys(cart).length === 0) {
      toast.error('Votre panier est vide')
      return
    }

    if (!customerName || customerName.trim().length < 2) {
      toast.error('Veuillez saisir votre nom (minimum 2 caractères)')
      return
    }

    setIsSubmitting(true)
    try {
      const orderItems = Object.values(cart).map((item) => ({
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
          tableId: table.id,
          customerName: customerName.trim(),
          items: orderItems,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || 'Erreur lors de la commande')
      }

      const newOrder = await response.json()
      setCurrentOrder(newOrder.order)
      setCart({})
      setCustomerName('')
      
      // Vider le panier dans la base de données après la commande
      try {
        await fetch(`/api/cart/${table.id}`, {
          method: 'DELETE',
        })
      } catch (error) {
        console.error('Error clearing cart:', error)
      }
      
      toast.success('Commande envoyée avec succès !')
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Une erreur est survenue'
      toast.error(errorMessage)
      console.error(error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <Clock className="w-5 h-5 text-yellow-500" />
      case 'IN_KITCHEN':
        return <ChefHat className="w-5 h-5 text-orange-500" />
      case 'READY':
        return <CheckCircle className="w-5 h-5 text-green-500" />
      default:
        return null
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'En attente'
      case 'IN_KITCHEN':
        return 'En cuisine'
      case 'READY':
        return 'Prêt'
      default:
        return status
    }
  }

  // Polling pour mettre à jour le statut de la commande
  useEffect(() => {
    if (!currentOrder) return

    const interval = setInterval(async () => {
      try {
        const response = await fetch(`/api/orders/${currentOrder.id}`)
        if (response.ok) {
          const order = await response.json()
          setCurrentOrder(order)
        }
      } catch (error) {
        console.error('Error fetching order status:', error)
      }
    }, 5000) // Vérifier toutes les 5 secondes

    return () => clearInterval(interval)
  }, [currentOrder])

  return (
    <div className="container mx-auto px-4 py-4 md:py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-8">
        {/* Menu */}
        <div className="lg:col-span-2">
          {categories.map((category) => (
            <div key={category.id} className="mb-8 md:mb-12">
              <h2 className="text-2xl md:text-3xl font-playfair font-bold mb-4 md:mb-6">{category.name}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                {category.dishes.map((dish) => (
                  <Card key={dish.id} className="overflow-hidden">
                    <CardHeader className="p-4">
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2">
                        <CardTitle className="text-base md:text-lg">{dish.name}</CardTitle>
                        <span className="text-lg md:text-xl font-bold text-primary">
                          {dish.price.toFixed(0)} FCFA
                        </span>
                      </div>
                      {dish.description && (
                        <p className="text-xs md:text-sm text-gray-600 mt-1">{dish.description}</p>
                      )}
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                      <div className="flex items-center gap-2">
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
                              {cart[dish.id].quantity}
                            </span>
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => addToCart(dish)}
                              className="h-9 w-9"
                            >
                              <Plus className="w-4 h-4" />
                            </Button>
                          </>
                        ) : (
                          <Button
                            onClick={() => addToCart(dish)}
                            className="w-full text-sm"
                            size="sm"
                          >
                            <Plus className="w-4 h-4 mr-2" />
                            Ajouter
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Panier et commande actuelle */}
        <div className="space-y-4 md:space-y-6">
          {/* Panier */}
          <Card className="sticky top-20 md:top-24">
            <CardHeader className="p-4">
              <CardTitle className="flex items-center gap-2 text-base md:text-lg">
                <ShoppingCart className="w-4 h-4 md:w-5 md:h-5" />
                Panier ({getCartItemCount()})
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0 space-y-3 md:space-y-4">
              {Object.keys(cart).length === 0 ? (
                <p className="text-gray-500 text-center py-4 text-sm">Votre panier est vide</p>
              ) : (
                <>
                  {Object.values(cart).map((item) => (
                    <div key={item.dish.id} className="flex items-center justify-between border-b pb-2 gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm md:text-base truncate">{item.dish.name}</p>
                        <p className="text-xs md:text-sm text-gray-500">
                          {item.dish.price.toFixed(0)} FCFA x {item.quantity}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 md:gap-2 flex-shrink-0">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeFromCart(item.dish.id)}
                          className="h-8 w-8 md:h-10 md:w-10"
                        >
                          <Minus className="w-3 h-3 md:w-4 md:h-4" />
                        </Button>
                        <span className="w-6 md:w-8 text-center text-sm">{item.quantity}</span>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => addToCart(item.dish)}
                          className="h-8 w-8 md:h-10 md:w-10"
                        >
                          <Plus className="w-3 h-3 md:w-4 md:h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                  <div className="pt-3 md:pt-4 border-t space-y-3 md:space-y-4">
                    <div>
                      <label htmlFor="customerName" className="block text-sm font-medium mb-2">
                        Votre nom *
                      </label>
                      <Input
                        id="customerName"
                        type="text"
                        placeholder="Entrez votre nom"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full"
                        required
                        minLength={2}
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Requis pour valider la commande
                      </p>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-base md:text-lg font-semibold">Total:</span>
                      <span className="text-xl md:text-2xl font-bold text-primary">
                        {getCartTotal().toFixed(0)} FCFA
                      </span>
                    </div>
                    <Button
                      onClick={handleSubmitOrder}
                      className="w-full text-sm md:text-base"
                      disabled={isSubmitting || !customerName.trim() || customerName.trim().length < 2}
                    >
                      {isSubmitting ? 'Envoi...' : 'Commander'}
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Commande actuelle */}
          {currentOrder && (
            <Card>
              <CardHeader>
                <CardTitle>Commande en cours</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 mb-4">
                  {getStatusIcon(currentOrder.status)}
                  <span className="font-semibold">{getStatusText(currentOrder.status)}</span>
                </div>
                <div className="space-y-2">
                  {currentOrder.orderItems.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span>
                        {item.quantity}x {item.dish.name}
                      </span>
                      <span>{(item.price * item.quantity).toFixed(0)} FCFA</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}


