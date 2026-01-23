'use client'

import { useState, useRef, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Upload, X, Image as ImageIcon } from 'lucide-react'
import toast from 'react-hot-toast'
import Image from 'next/image'

const dishSchema = z.object({
  name: z.string().min(2, 'Le nom doit contenir au moins 2 caractères'),
  slug: z.string().min(2, 'Le slug est requis'),
  description: z.string().optional(),
  price: z.number().min(0, 'Le prix doit être positif'),
  image: z.string().optional(),
  ingredients: z.string().optional(),
  allergens: z.string().optional(),
  categoryId: z.string().min(1, 'La catégorie est requise'),
  order: z.number().default(0),
})

type DishFormData = z.infer<typeof dishSchema>

interface EditDishFormProps {
  dish: {
    id: string
    name: string
    slug: string
    description: string | null
    price: number
    image: string | null
    ingredients: string | null
    allergens: string | null
    categoryId: string
    order: number
  }
  categories: Array<{ id: string; name: string }>
  onSuccess: () => void
  onCancel: () => void
}

export function EditDishForm({ dish, categories, onSuccess, onCancel }: EditDishFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [imageUrl, setImageUrl] = useState<string | null>(dish.image)
  const [previewUrl, setPreviewUrl] = useState<string | null>(dish.image || null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<DishFormData>({
    resolver: zodResolver(dishSchema),
    defaultValues: {
      name: dish.name,
      slug: dish.slug,
      description: dish.description || '',
      price: dish.price,
      image: dish.image || '',
      ingredients: dish.ingredients || '',
      allergens: dish.allergens || '',
      categoryId: dish.categoryId,
      order: dish.order,
    },
  })

  useEffect(() => {
    setValue('image', imageUrl || '')
  }, [imageUrl, setValue])

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('Le fichier doit être une image')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Le fichier est trop volumineux (max 5MB)')
      return
    }

    const reader = new FileReader()
    reader.onloadend = () => {
      setPreviewUrl(reader.result as string)
    }
    reader.readAsDataURL(file)

    setIsUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) throw new Error('Erreur lors de l\'upload')

      const data = await response.json()
      setImageUrl(data.url)
      setValue('image', data.url)
      toast.success('Image uploadée avec succès')
    } catch (error) {
      toast.error('Erreur lors de l\'upload de l\'image')
    } finally {
      setIsUploading(false)
    }
  }

  const removeImage = () => {
    setImageUrl(null)
    setPreviewUrl(null)
    setValue('image', '')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const onSubmit = async (data: DishFormData) => {
    setIsSubmitting(true)
    try {
      const response = await fetch(`/api/admin/dishes/${dish.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          image: imageUrl || null,
        }),
      })

      if (!response.ok) throw new Error('Erreur lors de la mise à jour')

      toast.success('Plat mis à jour avec succès')
      onSuccess()
    } catch (error) {
      toast.error('Erreur lors de la mise à jour du plat')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Modifier le plat</CardTitle>
        <CardDescription>Modifiez les informations du plat</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Nom *</label>
              <Input {...register('name')} placeholder="Nom du plat" />
              {errors.name && (
                <p className="text-sm text-red-500 mt-1">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Slug *</label>
              <Input {...register('slug')} placeholder="nom-du-plat" />
              {errors.slug && (
                <p className="text-sm text-red-500 mt-1">{errors.slug.message}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Description</label>
            <textarea
              {...register('description')}
              className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              placeholder="Description du plat"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Image du plat</label>
            <div className="space-y-4">
              {previewUrl ? (
                <div className="relative w-full h-48 border rounded-lg overflow-hidden bg-gray-100">
                  <Image
                    src={previewUrl}
                    alt="Preview"
                    fill
                    className="object-cover"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2"
                    onClick={removeImage}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-primary transition-colors"
                >
                  <ImageIcon className="w-12 h-12 mx-auto text-gray-400 mb-2" />
                  <p className="text-sm text-gray-600 mb-1">
                    Cliquez pour uploader une image
                  </p>
                  <p className="text-xs text-gray-500">
                    PNG, JPG, WEBP jusqu'à 5MB
                  </p>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
              {isUploading && (
                <p className="text-sm text-gray-500">Upload en cours...</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Prix (FCFA) *</label>
              <Input
                type="number"
                step="0.01"
                {...register('price', { valueAsNumber: true })}
                placeholder="5000"
              />
              {errors.price && (
                <p className="text-sm text-red-500 mt-1">{errors.price.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Catégorie *</label>
              <select
                {...register('categoryId')}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">Sélectionner une catégorie</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id} selected={cat.id === dish.categoryId}>
                    {cat.name}
                  </option>
                ))}
              </select>
              {errors.categoryId && (
                <p className="text-sm text-red-500 mt-1">{errors.categoryId.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Ordre</label>
              <Input
                type="number"
                {...register('order', { valueAsNumber: true })}
                placeholder="0"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Ingrédients</label>
            <Input
              {...register('ingredients')}
              placeholder="Ingrédients séparés par des virgules"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Allergènes</label>
            <Input
              {...register('allergens')}
              placeholder="Allergènes séparés par des virgules"
            />
          </div>

          <div className="flex gap-2">
            <Button type="submit" disabled={isSubmitting} className="flex-1">
              {isSubmitting ? 'Mise à jour...' : 'Mettre à jour'}
            </Button>
            <Button type="button" variant="outline" onClick={onCancel}>
              Annuler
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}



