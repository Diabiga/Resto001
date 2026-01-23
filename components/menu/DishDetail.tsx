'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Plus, Minus } from 'lucide-react'
import Image from 'next/image'
import { useState } from 'react'
import toast from 'react-hot-toast'

interface DishDetailProps {
  dish: {
    id: string
    name: string
    description: string | null
    price: number
    image: string | null
    ingredients: string | null
    allergens: string | null
    category: {
      name: string
    }
  }
}

export function DishDetail({ dish }: DishDetailProps) {
  const [quantity, setQuantity] = useState(1)

  const addToCart = () => {
    toast.success(`${quantity} x ${dish.name} ajouté au panier`)
    // TODO: Implémenter la logique du panier
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="relative h-[500px] rounded-lg overflow-hidden bg-gray-200">
          {dish.image ? (
            <Image
              src={dish.image}
              alt={dish.name}
              fill
              className="object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-gray-400">Image non disponible</span>
            </div>
          )}
        </div>

        <Card>
          <CardHeader>
            <div className="text-sm text-primary mb-2">{dish.category.name}</div>
            <CardTitle className="text-3xl mb-2">{dish.name}</CardTitle>
            <div className="text-3xl font-bold text-primary mb-4">
              {dish.price.toFixed(0)} FCFA
            </div>
            {dish.description && (
              <CardDescription className="text-base">
                {dish.description}
              </CardDescription>
            )}
          </CardHeader>
          <CardContent className="space-y-6">
            {dish.ingredients && (
              <div>
                <h3 className="font-semibold mb-2">Ingrédients</h3>
                <p className="text-gray-600">{dish.ingredients}</p>
              </div>
            )}

            {dish.allergens && (
              <div>
                <h3 className="font-semibold mb-2 text-orange-600">Allergènes</h3>
                <p className="text-orange-600">{dish.allergens}</p>
              </div>
            )}

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 border rounded-lg">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  <Minus className="w-4 h-4" />
                </Button>
                <span className="font-semibold w-12 text-center">{quantity}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setQuantity(quantity + 1)}
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              <Button onClick={addToCart} className="flex-1">
                <Plus className="w-4 h-4 mr-2" />
                Ajouter au panier
              </Button>
            </div>

            <div className="pt-4 border-t">
              <p className="text-sm text-gray-500">
                Total: <span className="font-bold text-lg text-primary">
                  {(dish.price * quantity).toFixed(0)} FCFA
                </span>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}



