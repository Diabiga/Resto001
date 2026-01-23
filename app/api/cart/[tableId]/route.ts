/**
 * ============================================================================
 * BACKEND - API Routes pour le Panier (par Table)
 * ============================================================================
 * 
 * Ce fichier gère les opérations CRUD sur les paniers associés aux tables.
 * Chaque table a un panier unique qui persiste en base de données.
 * 
 * Routes disponibles:
 * - GET /api/cart/[tableId] - Récupérer ou créer le panier d'une table
 * - POST /api/cart/[tableId] - Ajouter un plat au panier
 * - PATCH /api/cart/[tableId] - Mettre à jour la quantité d'un plat
 * - DELETE /api/cart/[tableId] - Supprimer un plat ou vider le panier
 * 
 * @module app/api/cart/[tableId]/route
 */

import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

/**
 * ============================================================================
 * BACKEND - GET /api/cart/[tableId]
 * ============================================================================
 * 
 * Récupère le panier d'une table spécifique. Si le panier n'existe pas,
 * il est créé automatiquement.
 * 
 * @param {Request} request - Requête HTTP
 * @param {Object} params - Paramètres de route contenant tableId
 * @param {Promise<{tableId: string}>} params.params - Promise contenant l'ID de la table
 * @returns {Promise<NextResponse>} Réponse JSON avec le panier et ses articles
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ tableId: string }> }
) {
  try {
    const { tableId } = await params

    // Récupérer ou créer le panier pour cette table
    let cart = await prisma.cart.findUnique({
      where: { tableId },
      include: {
        cartItems: {
          include: {
            dish: true,
          },
        },
      },
    })

    // Si le panier n'existe pas, le créer
    if (!cart) {
      cart = await prisma.cart.create({
        data: {
          tableId,
        },
        include: {
          cartItems: {
            include: {
              dish: true,
            },
          },
        },
      })
    }

    return NextResponse.json(cart)
  } catch (error) {
    console.error('Error fetching cart:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération du panier' },
      { status: 500 }
    )
  }
}

/**
 * ============================================================================
 * BACKEND - POST /api/cart/[tableId]
 * ============================================================================
 * 
 * Ajoute un plat au panier d'une table. Si le plat existe déjà,
 * la quantité est incrémentée.
 * 
 * @param {Request} request - Requête HTTP contenant dishId et quantity
 * @param {Object} params - Paramètres de route contenant tableId
 * @param {Promise<{tableId: string}>} params.params - Promise contenant l'ID de la table
 * @returns {Promise<NextResponse>} Réponse JSON avec le panier mis à jour
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ tableId: string }> }
) {
  try {
    const { tableId } = await params
    const body = await request.json()
    const { dishId, quantity = 1 } = body

    if (!dishId) {
      return NextResponse.json(
        { error: 'dishId est requis' },
        { status: 400 }
      )
    }

    // Récupérer ou créer le panier
    let cart = await prisma.cart.findUnique({
      where: { tableId },
    })

    if (!cart) {
      cart = await prisma.cart.create({
        data: {
          tableId,
        },
      })
    }

    // Vérifier si le plat existe déjà dans le panier
    const existingCartItem = await prisma.cartItem.findUnique({
      where: {
        cartId_dishId: {
          cartId: cart.id,
          dishId,
        },
      },
    })

    if (existingCartItem) {
      // Mettre à jour la quantité
      const updatedCartItem = await prisma.cartItem.update({
        where: {
          id: existingCartItem.id,
        },
        data: {
          quantity: existingCartItem.quantity + quantity,
        },
        include: {
          dish: true,
        },
      })

      // Récupérer le panier complet
      const updatedCart = await prisma.cart.findUnique({
        where: { id: cart.id },
        include: {
          cartItems: {
            include: {
              dish: true,
            },
          },
        },
      })

      return NextResponse.json(updatedCart)
    } else {
      // Créer un nouvel élément de panier
      await prisma.cartItem.create({
        data: {
          cartId: cart.id,
          dishId,
          quantity,
        },
      })

      // Récupérer le panier complet
      const updatedCart = await prisma.cart.findUnique({
        where: { id: cart.id },
        include: {
          cartItems: {
            include: {
              dish: true,
            },
          },
        },
      })

      return NextResponse.json(updatedCart)
    }
  } catch (error) {
    console.error('Error adding to cart:', error)
    return NextResponse.json(
      { error: 'Erreur lors de l\'ajout au panier' },
      { status: 500 }
    )
  }
}

// PATCH - Mettre à jour la quantité d'un plat dans le panier
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ tableId: string }> }
) {
  try {
    const { tableId } = await params
    const body = await request.json()
    const { dishId, quantity } = body

    if (!dishId || quantity === undefined) {
      return NextResponse.json(
        { error: 'dishId et quantity sont requis' },
        { status: 400 }
      )
    }

    // Récupérer le panier
    const cart = await prisma.cart.findUnique({
      where: { tableId },
    })

    if (!cart) {
      return NextResponse.json(
        { error: 'Panier non trouvé' },
        { status: 404 }
      )
    }

    // Trouver l'élément du panier
    const cartItem = await prisma.cartItem.findUnique({
      where: {
        cartId_dishId: {
          cartId: cart.id,
          dishId,
        },
      },
    })

    if (!cartItem) {
      return NextResponse.json(
        { error: 'Élément du panier non trouvé' },
        { status: 404 }
      )
    }

    if (quantity <= 0) {
      // Supprimer l'élément si la quantité est 0 ou moins
      await prisma.cartItem.delete({
        where: {
          id: cartItem.id,
        },
      })
    } else {
      // Mettre à jour la quantité
      await prisma.cartItem.update({
        where: {
          id: cartItem.id,
        },
        data: {
          quantity,
        },
      })
    }

    // Récupérer le panier complet
    const updatedCart = await prisma.cart.findUnique({
      where: { id: cart.id },
      include: {
        cartItems: {
          include: {
            dish: true,
          },
        },
      },
    })

    return NextResponse.json(updatedCart)
  } catch (error) {
    console.error('Error updating cart:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour du panier' },
      { status: 500 }
    )
  }
}

// DELETE - Supprimer un plat du panier ou vider le panier
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ tableId: string }> }
) {
  try {
    const { tableId } = await params
    const { searchParams } = new URL(request.url)
    const dishId = searchParams.get('dishId')

    // Récupérer le panier
    const cart = await prisma.cart.findUnique({
      where: { tableId },
    })

    if (!cart) {
      return NextResponse.json(
        { error: 'Panier non trouvé' },
        { status: 404 }
      )
    }

    if (dishId) {
      // Supprimer un plat spécifique
      const cartItem = await prisma.cartItem.findUnique({
        where: {
          cartId_dishId: {
            cartId: cart.id,
            dishId,
          },
        },
      })

      if (cartItem) {
        await prisma.cartItem.delete({
          where: {
            id: cartItem.id,
          },
        })
      }
    } else {
      // Vider tout le panier
      await prisma.cartItem.deleteMany({
        where: {
          cartId: cart.id,
        },
      })
    }

    // Récupérer le panier complet
    const updatedCart = await prisma.cart.findUnique({
      where: { id: cart.id },
      include: {
        cartItems: {
          include: {
            dish: true,
          },
        },
      },
    })

    return NextResponse.json(updatedCart)
  } catch (error) {
    console.error('Error deleting from cart:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la suppression du panier' },
      { status: 500 }
    )
  }
}

