/**
 * ============================================================================
 * BACKEND - API Routes pour les Commandes
 * ============================================================================
 * 
 * Ce fichier contient les endpoints API pour gérer les commandes du restaurant.
 * Les commandes peuvent être de type TABLE (sur place) ou DELIVERY (livraison).
 * 
 * Routes disponibles:
 * - POST /api/orders - Créer une nouvelle commande
 * - GET /api/orders - Récupérer la liste des commandes (avec filtres optionnels)
 * 
 * @module app/api/orders/route
 */

import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

/**
 * Schéma de validation Zod pour les commandes
 * Valide les données d'entrée avant création d'une commande
 */
const orderSchema = z.object({
  tableId: z.string().optional(),
  customerName: z.string().min(2, 'Le nom du client est requis (minimum 2 caractères)'),
  customerPhone: z.string().optional(),
  customerEmail: z.string().email().optional().or(z.literal('')),
  deliveryAddress: z.string().optional(),
  orderType: z.enum(['TABLE', 'DELIVERY']).default('TABLE'),
  items: z.array(
    z.object({
      dishId: z.string(),
      quantity: z.number().min(1),
      price: z.number(),
    })
  ),
})

/**
 * ============================================================================
 * BACKEND - POST /api/orders
 * ============================================================================
 * 
 * Crée une nouvelle commande dans le système.
 * 
 * @param {Request} request - Requête HTTP contenant les données de la commande
 * @returns {Promise<NextResponse>} Réponse JSON avec la commande créée ou une erreur
 * 
 * @example
 * POST /api/orders
 * Body: {
 *   tableId: "table123",
 *   customerName: "John Doe",
 *   orderType: "TABLE",
 *   items: [{ dishId: "dish1", quantity: 2, price: 5000 }]
 * }
 */
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const data = orderSchema.parse(body)

    const total = data.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    )

    // Pour les livraisons, vérifier que les champs requis sont présents
    if (data.orderType === 'DELIVERY') {
      if (!data.customerPhone || !data.deliveryAddress) {
        return NextResponse.json(
          { error: 'Le téléphone et l\'adresse sont requis pour les livraisons' },
          { status: 400 }
        )
      }
    }

    // Pour les commandes à table, vérifier que tableId est présent
    if (data.orderType === 'TABLE' && !data.tableId) {
      return NextResponse.json(
        { error: 'tableId est requis pour les commandes à table' },
        { status: 400 }
      )
    }

    const order = await prisma.order.create({
      data: {
        tableId: data.tableId || null,
        customerName: data.customerName,
        customerPhone: data.customerPhone || null,
        customerEmail: data.customerEmail || null,
        deliveryAddress: data.deliveryAddress || null,
        orderType: data.orderType,
        status: 'PENDING',
        total,
        orderItems: {
          create: data.items.map((item) => ({
            dishId: item.dishId,
            quantity: item.quantity,
            price: item.price,
          })),
        },
      },
      include: {
        orderItems: {
          include: {
            dish: true,
          },
        },
        table: true,
      },
    })

    return NextResponse.json(
      { message: 'Commande créée avec succès', order },
      { status: 201 }
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Données invalides', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Error creating order:', error)
    
    // Afficher plus de détails sur l'erreur pour le débogage
    const errorMessage = error instanceof Error ? error.message : 'Erreur inconnue'
    const errorDetails = error instanceof Error ? error.stack : String(error)
    
    console.error('Error details:', errorDetails)
    
    return NextResponse.json(
      { 
        error: 'Erreur lors de la création de la commande',
        message: errorMessage,
        // Ne pas exposer les détails en production
        ...(process.env.NODE_ENV === 'development' && { details: errorDetails })
      },
      { status: 500 }
    )
  }
}

/**
 * ============================================================================
 * BACKEND - GET /api/orders
 * ============================================================================
 * 
 * Récupère la liste des commandes avec possibilité de filtrer par statut.
 * 
 * @param {Request} request - Requête HTTP avec paramètres de requête optionnels
 * @returns {Promise<NextResponse>} Réponse JSON avec la liste des commandes
 * 
 * @example
 * GET /api/orders?status=PENDING,IN_KITCHEN
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const statusParam = searchParams.get('status')

    let where: any = {}
    if (statusParam) {
      const statuses = statusParam.split(',')
      where.status = { in: statuses }
    }

    const orders = await prisma.order.findMany({
      where,
      include: {
        orderItems: {
          include: {
            dish: true,
          },
        },
        table: true,
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(orders)
  } catch (error) {
    console.error('Error fetching orders:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des commandes' },
      { status: 500 }
    )
  }
}
