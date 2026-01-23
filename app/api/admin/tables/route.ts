import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { z } from 'zod'
import { generateQRCodeURL } from '@/lib/qrcode'

const tableSchema = z.object({
  number: z.number().min(1),
  capacity: z.number().min(1),
})

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    const body = await request.json()
    const data = tableSchema.parse(body)

    // Vérifier si le numéro existe déjà
    const existingTable = await prisma.table.findUnique({
      where: { number: data.number },
    })

    if (existingTable) {
      return NextResponse.json(
        { error: 'Une table avec ce numéro existe déjà' },
        { status: 400 }
      )
    }

    const table = await prisma.table.create({
      data: {
        number: data.number,
        capacity: data.capacity,
        qrCode: `table-${data.number}-${Date.now()}`,
        isActive: true,
      },
    })

    // Générer l'URL du QR code avec l'ID réel
    const qrCodeURL = generateQRCodeURL(table.id)

    // Mettre à jour avec le QR code correct
    const updatedTable = await prisma.table.update({
      where: { id: table.id },
      data: { qrCode: qrCodeURL },
    })

    return NextResponse.json(updatedTable, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Données invalides', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Error creating table:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la création' },
      { status: 500 }
    )
  }
}

