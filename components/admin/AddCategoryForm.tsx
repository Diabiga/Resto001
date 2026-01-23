'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import toast from 'react-hot-toast'

const categorySchema = z.object({
  name: z.string().min(2, 'Le nom doit contenir au moins 2 caractères'),
  slug: z.string().min(2, 'Le slug est requis'),
  description: z.string().optional(),
  order: z.number().default(0),
})

type CategoryFormData = z.infer<typeof categorySchema>

interface AddCategoryFormProps {
  onSuccess: () => void
}

export function AddCategoryForm({ onSuccess }: AddCategoryFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      order: 0,
    },
  })

  const onSubmit = async (data: CategoryFormData) => {
    setIsSubmitting(true)
    try {
      const response = await fetch('/api/admin/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!response.ok) throw new Error('Erreur lors de la création')

      toast.success('Catégorie ajoutée avec succès')
      reset()
      onSuccess()
    } catch (error) {
      toast.error('Erreur lors de l\'ajout de la catégorie')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Ajouter une catégorie</CardTitle>
        <CardDescription>Créez une nouvelle catégorie pour le menu</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Nom *</label>
              <Input {...register('name')} placeholder="Nom de la catégorie" />
              {errors.name && (
                <p className="text-sm text-red-500 mt-1">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Slug *</label>
              <Input
                {...register('slug')}
                placeholder="nom-categorie"
              />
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
              placeholder="Description de la catégorie"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Ordre</label>
            <Input
              type="number"
              {...register('order', { valueAsNumber: true })}
              placeholder="0"
            />
          </div>

          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting ? 'Ajout en cours...' : 'Ajouter la catégorie'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}



