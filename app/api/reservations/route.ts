import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { sendReservationConfirmation } from '@/lib/email'
import { z } from 'zod'

const reservationSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(8),
  guests: z.number().min(1).max(20),
  date: z.string(),
  time: z.string(),
  message: z.string().optional(),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const data = reservationSchema.parse(body)

    const reservation = await prisma.reservation.create({
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone,
        guests: data.guests,
        date: new Date(data.date),
        time: data.time,
        message: data.message,
        status: 'PENDING',
      },
    })

    // Envoyer l'email de confirmation
    try {
      await sendReservationConfirmation(data.email, {
        name: data.name,
        date: new Date(data.date).toLocaleDateString('fr-FR'),
        time: data.time,
        guests: data.guests,
        phone: data.phone,
      })
    } catch (emailError) {
      console.error('Error sending email:', emailError)
      // Ne pas faire échouer la réservation si l'email échoue
    }

    return NextResponse.json(
      { message: 'Réservation créée avec succès', reservation },
      { status: 201 }
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Données invalides', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Error creating reservation:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la création de la réservation' },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    const reservations = await prisma.reservation.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        table: true,
      },
    })

    return NextResponse.json(reservations)
  } catch (error) {
    console.error('Error fetching reservations:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des réservations' },
      { status: 500 }
    )
  }
}



