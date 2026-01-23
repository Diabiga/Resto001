/**
 * ============================================================================
 * FRONTEND - Composant Header
 * ============================================================================
 * 
 * Composant React client-side pour l'en-tête de navigation du site.
 * 
 * Fonctionnalités:
 * - Navigation principale (Accueil, Menu, Réservation, Commander, Livraison, Blog)
 * - Indicateur de panier avec compteur d'articles
 * - Gestion du panier (table ou session)
 * - Boutons de contact (WhatsApp, Téléphone)
 * - Menu mobile responsive
 * 
 * Le panier est chargé automatiquement depuis l'API selon le contexte:
 * - Panier de table si une table est sélectionnée
 * - Panier de session pour les livraisons
 * 
 * @module components/layout/Header
 * @component
 */

'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Phone, MessageCircle, Menu, X, ShoppingCart, Home } from 'lucide-react'

/**
 * ============================================================================
 * FRONTEND - Composant Header
 * ============================================================================
 * 
 * Composant d'en-tête avec navigation et panier.
 * 
 * @returns {JSX.Element} En-tête de navigation avec menu et panier
 */
export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [cartItemCount, setCartItemCount] = useState(0)
  const [currentTableId, setCurrentTableId] = useState<string | null>(null)
  const pathname = usePathname()
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '+2250000000000'
  const phoneNumber = process.env.NEXT_PUBLIC_PHONE_NUMBER || '+2250000000000'

  // Extraire le tableId de l'URL si on est sur une page de table
  const tableIdMatch = pathname?.match(/^\/table\/([^\/]+)$/)
  const urlTableId = tableIdMatch ? tableIdMatch[1] : null

  // Charger le tableId depuis localStorage au montage et le mettre à jour si on est sur une page de table
  useEffect(() => {
    if (typeof window !== 'undefined') {
      // Si on est sur une page de table, sauvegarder le tableId dans localStorage
      if (urlTableId) {
        localStorage.setItem('currentTableId', urlTableId)
        setCurrentTableId(urlTableId)
      } else {
        // Sinon, récupérer le tableId depuis localStorage
        const storedTableId = localStorage.getItem('currentTableId')
        if (storedTableId) {
          setCurrentTableId(storedTableId)
        }
      }
    }
  }, [urlTableId])

  /**
   * ============================================================================
   * FRONTEND - Fonction: loadCart
   * ============================================================================
   * 
   * Charge le panier depuis l'API backend.
   * Détecte automatiquement si on utilise un panier de table ou de session.
   * 
   * Logique:
   * - Si tableId existe → charge /api/cart/[tableId]
   * - Sinon → charge /api/cart/session/[sessionId] depuis localStorage
   * 
   * @returns {Promise<void>}
   */
  const loadCart = async () => {
    try {
      const tableId = urlTableId || currentTableId
      
      if (tableId) {
        // Charger le panier de table
        const response = await fetch(`/api/cart/${tableId}`)
        if (response.ok) {
          const cartData = await response.json()
          const totalItems = cartData.cartItems?.reduce(
            (sum: number, item: any) => sum + item.quantity,
            0
          ) || 0
          setCartItemCount(totalItems)
        }
      } else {
        // Charger le panier de session
        if (typeof window !== 'undefined') {
          const sessionId = localStorage.getItem('sessionId')
          if (sessionId) {
            const response = await fetch(`/api/cart/session/${sessionId}`)
            if (response.ok) {
              const cartData = await response.json()
              const totalItems = cartData.cartItems?.reduce(
                (sum: number, item: any) => sum + item.quantity,
                0
              ) || 0
              setCartItemCount(totalItems)
            }
          } else {
            setCartItemCount(0)
          }
        }
      }
    } catch (error) {
      console.error('Error loading cart:', error)
    }
  }

  // Charger le panier basé sur le tableId actuel (depuis l'URL ou localStorage) ou sessionId
  useEffect(() => {
    loadCart()

    // Polling pour mettre à jour le panier toutes les 2 secondes
    const interval = setInterval(loadCart, 2000)

    // Écouter les événements de mise à jour du panier
    const handleCartUpdate = () => {
      loadCart()
    }

    window.addEventListener('cartUpdated', handleCartUpdate)

    return () => {
      clearInterval(interval)
      window.removeEventListener('cartUpdated', handleCartUpdate)
    }
  }, [urlTableId, currentTableId])

  return (
    <header className="fixed top-0 w-full bg-black/95 backdrop-blur-sm z-50 border-b border-primary/20">
      <div className="container mx-auto px-4 py-3 md:py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-xl md:text-2xl font-playfair font-bold text-primary">
            Restaurant Premium
          </Link>
          
          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-6">
            <Link href="/" className="text-white hover:text-primary transition-colors text-sm">
              Accueil
            </Link>
            <Link href="/menu" className="text-white hover:text-primary transition-colors text-sm">
              Menu
            </Link>
            <Link href="/reservation" className="text-white hover:text-primary transition-colors text-sm">
              Réservation
            </Link>
            <Link href="/commander" className="text-white hover:text-primary transition-colors text-sm">
              Commander
            </Link>
            <Link href="/menu" className="text-white hover:text-primary transition-colors text-sm flex items-center gap-1">
              <Home className="w-4 h-4" />
              Livraison
            </Link>
            <Link href="/blog" className="text-white hover:text-primary transition-colors text-sm">
              Blog
            </Link>
          </nav>

          <div className="flex items-center gap-2 md:gap-4">
            {/* Indicateur de panier - toujours visible */}
            <Link
              href={urlTableId || currentTableId ? `/table/${urlTableId || currentTableId}` : '/checkout'}
              className="relative p-2 rounded-full bg-primary hover:bg-primary/90 text-black transition-colors"
              aria-label={`Panier (${cartItemCount} article${cartItemCount > 1 ? 's' : ''})`}
              title={urlTableId || currentTableId ? `Panier (${cartItemCount} article${cartItemCount > 1 ? 's' : ''})` : cartItemCount > 0 ? 'Finaliser votre commande' : 'Votre panier est vide'}
            >
              <ShoppingCart className="w-4 h-4 md:w-5 md:h-5" />
              {cartItemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center min-w-[20px]">
                  {cartItemCount > 99 ? '99+' : cartItemCount}
                </span>
              )}
            </Link>
            
            {/* Contact buttons - toujours visibles */}
            <a
              href={`https://wa.me/${whatsappNumber.replace(/[^0-9]/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-full bg-green-600 hover:bg-green-700 text-white transition-colors"
              aria-label="WhatsApp"
            >
              <MessageCircle className="w-4 h-4 md:w-5 md:h-5" />
            </a>
            <a
              href={`tel:${phoneNumber}`}
              className="p-2 rounded-full bg-primary hover:bg-primary/90 text-black transition-colors"
              aria-label="Appeler"
            >
              <Phone className="w-4 h-4 md:w-5 md:h-5" />
            </a>
            
            {/* Desktop buttons */}
            <Link 
              href="/reservation"
              className="hidden lg:flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium border border-primary bg-background px-4 py-2 text-primary hover:bg-primary hover:text-black transition-colors"
            >
              Réserver
            </Link>
            <Link 
              href="/admin/login"
              className="hidden lg:flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium bg-gray-800 hover:bg-gray-700 px-4 py-2 text-white transition-colors"
            >
              Admin
            </Link>

            {/* Mobile menu button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="lg:hidden p-2 text-white hover:text-primary transition-colors"
              aria-label="Menu"
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <nav className="lg:hidden mt-4 pb-4 border-t border-gray-800 pt-4">
            <div className="flex flex-col gap-3">
              <Link 
                href="/" 
                className="text-white hover:text-primary transition-colors py-2"
                onClick={() => setIsMenuOpen(false)}
              >
                Accueil
              </Link>
              <Link 
                href="/menu" 
                className="text-white hover:text-primary transition-colors py-2"
                onClick={() => setIsMenuOpen(false)}
              >
                Menu
              </Link>
              <Link 
                href="/reservation" 
                className="text-white hover:text-primary transition-colors py-2"
                onClick={() => setIsMenuOpen(false)}
              >
                Réservation
              </Link>
              <Link 
                href="/commander" 
                className="text-white hover:text-primary transition-colors py-2"
                onClick={() => setIsMenuOpen(false)}
              >
                Commander
              </Link>
              <Link 
                href="/menu" 
                className="text-white hover:text-primary transition-colors py-2 flex items-center gap-2"
                onClick={() => setIsMenuOpen(false)}
              >
                <Home className="w-4 h-4" />
                Livraison
              </Link>
              <Link 
                href="/blog" 
                className="text-white hover:text-primary transition-colors py-2"
                onClick={() => setIsMenuOpen(false)}
              >
                Blog
              </Link>
              <div className="flex gap-2 pt-2 border-t border-gray-800">
                <Link 
                  href="/reservation"
                  className="flex-1 text-center py-2 rounded-md border border-primary text-primary hover:bg-primary hover:text-black transition-colors text-sm"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Réserver
                </Link>
                <Link 
                  href="/admin/login"
                  className="flex-1 text-center py-2 rounded-md bg-gray-800 hover:bg-gray-700 text-white transition-colors text-sm"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Admin
                </Link>
              </div>
            </div>
          </nav>
        )}
      </div>
    </header>
  )
}

