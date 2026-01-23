'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import toast from 'react-hot-toast'

const reservationSchema = z.object({
  name: z.string().min(2, 'Le nom doit contenir au moins 2 caractères'),
  email: z.string().email('Email invalide'),
  phone: z.string().min(8, 'Numéro de téléphone invalide'),
  guests: z.number().min(1).max(20),
  date: z.string().min(1, 'Date requise'),
  time: z.string().min(1, 'Heure requise'),
  message: z.string().optional(),
})

type ReservationFormData = z.infer<typeof reservationSchema>

export function ReservationForm() {
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ReservationFormData>({
    resolver: zodResolver(reservationSchema),
    defaultValues: {
      guests: 2,
    },
  })

  const onSubmit = async (data: ReservationFormData) => {
    setIsSubmitting(true)
    try {
      const response = await fetch('/api/reservations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        throw new Error('Erreur lors de la réservation')
      }

      toast.success('Réservation confirmée ! Vous recevrez un email de confirmation.')
      reset()
    } catch (error) {
      toast.error('Une erreur est survenue. Veuillez réessayer.')
      console.error(error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const today = new Date().toISOString().split('T')[0]

  return (
    <div className="container mx-auto px-4 py-12">
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="text-3xl">Formulaire de réservation</CardTitle>
          <CardDescription>
            Remplissez le formulaire ci-dessous pour réserver votre table
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium mb-2">
                  Nom complet *
                </label>
                <Input
                  id="name"
                  {...register('name')}
                  placeholder="Votre nom"
                  className="w-full"
                />
                {errors.name && (
                  <p className="text-sm text-red-500 mt-1">{errors.name.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium mb-2">
                  Email *
                </label>
                <Input
                  id="email"
                  type="email"
                  {...register('email')}
                  placeholder="votre@email.com"
                  className="w-full"
                />
                {errors.email && (
                  <p className="text-sm text-red-500 mt-1">{errors.email.message}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium mb-2">
                Téléphone *
              </label>
              <Input
                id="phone"
                type="tel"
                {...register('phone')}
                placeholder="+225 00 00 00 00 00"
              />
              {errors.phone && (
                <p className="text-sm text-red-500 mt-1">{errors.phone.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label htmlFor="date" className="block text-sm font-medium mb-2">
                  Date *
                </label>
                <Input
                  id="date"
                  type="date"
                  min={today}
                  {...register('date')}
                  className="w-full"
                />
                {errors.date && (
                  <p className="text-sm text-red-500 mt-1">{errors.date.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="time" className="block text-sm font-medium mb-2">
                  Heure *
                </label>
                <Input
                  id="time"
                  type="time"
                  {...register('time')}
                  className="w-full"
                />
                {errors.time && (
                  <p className="text-sm text-red-500 mt-1">{errors.time.message}</p>
                )}
              </div>

              <div className="sm:col-span-2 lg:col-span-1">
                <label htmlFor="guests" className="block text-sm font-medium mb-2">
                  Nombre de personnes *
                </label>
                <Input
                  id="guests"
                  type="number"
                  min="1"
                  max="20"
                  {...register('guests', { valueAsNumber: true })}
                  className="w-full"
                />
                {errors.guests && (
                  <p className="text-sm text-red-500 mt-1">{errors.guests.message}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="message" className="block text-sm font-medium mb-2">
                Message (optionnel)
              </label>
              <textarea
                id="message"
                {...register('message')}
                className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="Demandes spéciales, allergies, etc."
                rows={4}
              />
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Envoi en cours...' : 'Confirmer la réservation'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}


