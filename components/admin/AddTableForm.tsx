'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import toast from 'react-hot-toast'

const tableSchema = z.object({
  number: z.number().min(1, 'Le numéro doit être supérieur à 0'),
  capacity: z.number().min(1, 'La capacité doit être supérieure à 0'),
})

type TableFormData = z.infer<typeof tableSchema>

interface AddTableFormProps {
  onSuccess: () => void
}

export function AddTableForm({ onSuccess }: AddTableFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<TableFormData>({
    resolver: zodResolver(tableSchema),
  })

  const onSubmit = async (data: TableFormData) => {
    setIsSubmitting(true)
    try {
      const response = await fetch('/api/admin/tables', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!response.ok) throw new Error('Erreur lors de la création')

      toast.success('Table ajoutée avec succès')
      reset()
      onSuccess()
    } catch (error) {
      toast.error('Erreur lors de l\'ajout de la table')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Ajouter une table</CardTitle>
        <CardDescription>Créez une nouvelle table pour le restaurant</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Numéro de table *</label>
              <Input
                type="number"
                {...register('number', { valueAsNumber: true })}
                placeholder="1"
                className="w-full"
              />
              {errors.number && (
                <p className="text-sm text-red-500 mt-1">{errors.number.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Capacité *</label>
              <Input
                type="number"
                {...register('capacity', { valueAsNumber: true })}
                placeholder="4"
                className="w-full"
              />
              {errors.capacity && (
                <p className="text-sm text-red-500 mt-1">{errors.capacity.message}</p>
              )}
            </div>
          </div>

          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting ? 'Ajout en cours...' : 'Ajouter la table'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}


