'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Plus, Edit, Trash2, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { AddDishForm } from './AddDishForm'
import { AddCategoryForm } from './AddCategoryForm'
import { EditDishForm } from './EditDishForm'
import { useRouter } from 'next/navigation'
import Image from 'next/image'

interface Dish {
  id: string
  name: string
  slug: string
  description: string | null
  price: number
  image: string | null
  ingredients: string | null
  allergens: string | null
  categoryId: string
  isAvailable: boolean
  order: number
}

interface Category {
  id: string
  name: string
  slug: string
  description: string | null
  dishes: Dish[]
}

interface MenuManagementProps {
  categories: Category[]
}

export function MenuManagement({ categories: initialCategories }: MenuManagementProps) {
  const router = useRouter()
  const [categories, setCategories] = useState(initialCategories)
  const [showAddDish, setShowAddDish] = useState(false)
  const [showAddCategory, setShowAddCategory] = useState(false)
  const [editingDish, setEditingDish] = useState<string | null>(null)

  const handleRefresh = () => {
    router.refresh()
    setShowAddDish(false)
    setShowAddCategory(false)
    setEditingDish(null)
  }

  const handleDeleteDish = async (dishId: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce plat ?')) return

    try {
      const response = await fetch(`/api/admin/dishes/${dishId}`, {
        method: 'DELETE',
      })

      if (!response.ok) throw new Error('Erreur lors de la suppression')

      toast.success('Plat supprimé avec succès')
      setCategories((prev) =>
        prev.map((cat) => ({
          ...cat,
          dishes: cat.dishes.filter((d) => d.id !== dishId),
        }))
      )
    } catch (error) {
      toast.error('Erreur lors de la suppression')
    }
  }

  const toggleDishAvailability = async (dishId: string, currentStatus: boolean) => {
    try {
      const response = await fetch(`/api/admin/dishes/${dishId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isAvailable: !currentStatus }),
      })

      if (!response.ok) {
        setCategories((prev) =>
          prev.map((cat) => ({
            ...cat,
            dishes: cat.dishes.map((d) =>
              d.id === dishId ? { ...d, isAvailable: !currentStatus } : d
            ),
          }))
        )
        toast.success('Statut mis à jour')
      }
    } catch (error) {
      toast.error('Erreur lors de la mise à jour')
    }
  }

  const categoryOptions = categories.map((cat) => ({
    id: cat.id,
    name: cat.name,
  }))

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center gap-4">
        <Button onClick={() => setShowAddCategory(!showAddCategory)}>
          <Plus className="w-4 h-4 mr-2" />
          {showAddCategory ? 'Annuler' : 'Ajouter une catégorie'}
        </Button>
        <Button onClick={() => setShowAddDish(!showAddDish)}>
          <Plus className="w-4 h-4 mr-2" />
          {showAddDish ? 'Annuler' : 'Ajouter un plat'}
        </Button>
      </div>

      {showAddCategory && (
        <AddCategoryForm onSuccess={handleRefresh} />
      )}

      {showAddDish && (
        <AddDishForm categories={categoryOptions} onSuccess={handleRefresh} />
      )}

      {categories.map((category) => (
        <Card key={category.id}>
          <CardHeader>
            <CardTitle className="flex justify-between items-center">
              <span>{category.name}</span>
              <div className="flex gap-2">
                <Button variant="outline" size="icon">
                  <Edit className="w-4 h-4" />
                </Button>
              </div>
            </CardTitle>
            {category.description && (
              <p className="text-gray-600">{category.description}</p>
            )}
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {category.dishes.map((dish) => (
                <div key={dish.id}>
                  {editingDish === dish.id ? (
                    <EditDishForm
                      dish={dish}
                      categories={categoryOptions}
                      onSuccess={handleRefresh}
                      onCancel={() => setEditingDish(null)}
                    />
                  ) : (
                    <div className="flex flex-col sm:flex-row items-start gap-3 md:gap-4 p-3 md:p-4 border rounded-lg hover:shadow-md transition-shadow">
                      {dish.image && (
                        <div className="relative w-full sm:w-20 md:w-24 h-32 sm:h-20 md:h-24 rounded-lg overflow-hidden bg-gray-200 flex-shrink-0">
                          <Image
                            src={dish.image}
                            alt={dish.name}
                            fill
                            className="object-cover"
                            unoptimized
                          />
                        </div>
                      )}
                      <div className="flex-1 min-w-0 w-full sm:w-auto">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 flex-wrap">
                          <h3 className="font-semibold text-base md:text-lg">{dish.name}</h3>
                          <span className="text-primary font-bold text-base md:text-lg">
                            {dish.price.toFixed(0)} FCFA
                          </span>
                          <span
                            className={`text-xs px-2 py-1 rounded self-start ${
                              dish.isAvailable
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {dish.isAvailable ? 'Disponible' : 'Indisponible'}
                          </span>
                        </div>
                        {dish.description && (
                          <p className="text-xs md:text-sm text-gray-600 mt-1">{dish.description}</p>
                        )}
                        {dish.ingredients && (
                          <p className="text-xs text-gray-500 mt-1">
                            <strong>Ingrédients:</strong> {dish.ingredients}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-2 flex-shrink-0 w-full sm:w-auto justify-end sm:justify-start">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => setEditingDish(dish.id)}
                          title="Modifier le plat"
                          className="h-9 w-9 md:h-10 md:w-10"
                        >
                          <Edit className="w-3 h-3 md:w-4 md:h-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => toggleDishAvailability(dish.id, dish.isAvailable)}
                          title="Modifier la disponibilité"
                          className="h-9 w-9 md:h-10 md:w-10"
                        >
                          {dish.isAvailable ? '✓' : '✗'}
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => handleDeleteDish(dish.id)}
                          title="Supprimer"
                          className="h-9 w-9 md:h-10 md:w-10"
                        >
                          <Trash2 className="w-3 h-3 md:w-4 md:h-4 text-red-500" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
              {category.dishes.length === 0 && (
                <p className="text-gray-500 text-center py-4">
                  Aucun plat dans cette catégorie
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

