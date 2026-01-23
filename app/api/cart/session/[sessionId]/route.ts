import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET - Récupérer le panier d'une session
export async function GET(
  request: Request,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  try {
    const { sessionId } = await params

    // Récupérer ou créer le panier pour cette session
    let cart = await prisma.cart.findUnique({
      where: { sessionId },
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
          sessionId,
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

// POST - Ajouter un plat au panier de session
export async function POST(
  request: Request,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  try {
    const { sessionId } = await params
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
      where: { sessionId },
    })

    if (!cart) {
      cart = await prisma.cart.create({
        data: {
          sessionId,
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
      await prisma.cartItem.update({
        where: {
          id: existingCartItem.id,
        },
        data: {
          quantity: existingCartItem.quantity + quantity,
        },
      })
    } else {
      // Créer un nouvel élément de panier
      await prisma.cartItem.create({
        data: {
          cartId: cart.id,
          dishId,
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
  { params }: { params: Promise<{ sessionId: string }> }
) {
  try {
    const { sessionId } = await params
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
      where: { sessionId },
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
  { params }: { params: Promise<{ sessionId: string }> }
) {
  try {
    const { sessionId } = await params
    const { searchParams } = new URL(request.url)
    const dishId = searchParams.get('dishId')

    // Récupérer le panier
    const cart = await prisma.cart.findUnique({
      where: { sessionId },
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

