'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Check, X } from 'lucide-react'
import toast from 'react-hot-toast'

interface Reservation {
  id: string
  name: string
  email: string
  phone: string
  guests: number
  date: Date
  time: string
  message: string | null
  status: string
  table: {
    number: number
  } | null
}

interface ReservationsManagementProps {
  reservations: Reservation[]
}

export function ReservationsManagement({ reservations: initialReservations }: ReservationsManagementProps) {
  const updateReservationStatus = async (id: string, status: string) => {
    try {
      const response = await fetch(`/api/admin/reservations/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })

      if (!response.ok) throw new Error('Erreur lors de la mise à jour')

      toast.success('Statut mis à jour')
      window.location.reload()
    } catch (error) {
      toast.error('Erreur lors de la mise à jour')
    }
  }

  return (
    <div className="space-y-4">
      {initialReservations.map((reservation) => (
        <Card key={reservation.id}>
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle>{reservation.name}</CardTitle>
                <p className="text-sm text-gray-600 mt-1">
                  {reservation.email} • {reservation.phone}
                </p>
              </div>
              <span
                className={`text-xs px-3 py-1 rounded ${
                  reservation.status === 'CONFIRMED'
                    ? 'bg-green-100 text-green-800'
                    : reservation.status === 'CANCELLED'
                    ? 'bg-red-100 text-red-800'
                    : 'bg-yellow-100 text-yellow-800'
                }`}
              >
                {reservation.status === 'CONFIRMED'
                  ? 'Confirmée'
                  : reservation.status === 'CANCELLED'
                  ? 'Annulée'
                  : 'En attente'}
              </span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4 mb-4">
              <div>
                <p className="text-xs md:text-sm text-gray-600">Date</p>
                <p className="font-semibold text-sm md:text-base">
                  {new Date(reservation.date).toLocaleDateString('fr-FR')} à {reservation.time}
                </p>
              </div>
              <div>
                <p className="text-xs md:text-sm text-gray-600">Nombre de personnes</p>
                <p className="font-semibold text-sm md:text-base">{reservation.guests}</p>
              </div>
              {reservation.table && (
                <div className="sm:col-span-2 lg:col-span-1">
                  <p className="text-xs md:text-sm text-gray-600">Table</p>
                  <p className="font-semibold text-sm md:text-base">Table {reservation.table.number}</p>
                </div>
              )}
            </div>
            {reservation.message && (
              <div className="mb-4">
                <p className="text-sm text-gray-600">Message</p>
                <p className="text-sm">{reservation.message}</p>
              </div>
            )}
            {reservation.status === 'PENDING' && (
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={() => updateReservationStatus(reservation.id, 'CONFIRMED')}
                >
                  <Check className="w-4 h-4 mr-2" />
                  Confirmer
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => updateReservationStatus(reservation.id, 'CANCELLED')}
                >
                  <X className="w-4 h-4 mr-2" />
                  Annuler
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
      {initialReservations.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center text-gray-500">
            Aucune réservation
          </CardContent>
        </Card>
      )}
    </div>
  )
}


