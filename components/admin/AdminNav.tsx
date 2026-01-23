'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import {
  LayoutDashboard,
  Utensils,
  Calendar,
  Table as TableIcon,
  ShoppingCart,
  LogOut,
  ChefHat,
  UserCog,
  Menu,
  X,
} from 'lucide-react'

const navItems = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/menu', label: 'Menu', icon: Utensils },
  { href: '/admin/reservations', label: 'Réservations', icon: Calendar },
  { href: '/admin/tables', label: 'Tables', icon: TableIcon },
  { href: '/admin/orders', label: 'Commandes', icon: ShoppingCart },
  { href: '/admin/kitchen', label: 'Cuisine', icon: ChefHat },
  { href: '/admin/users', label: 'Utilisateurs', icon: UserCog },
]

export function AdminNav() {
  const pathname = usePathname()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  return (
    <nav className="bg-black text-white border-b border-gray-800">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-14 md:h-16">
          <Link href="/admin/dashboard" className="text-lg md:text-2xl font-playfair font-bold text-primary">
            Admin Panel
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-2">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors text-sm ${
                    isActive
                      ? 'bg-primary text-black'
                      : 'hover:bg-gray-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              )
            })}
            <Button
              variant="ghost"
              onClick={() => signOut({ callbackUrl: '/admin/login' })}
              className="text-white hover:bg-gray-800 text-sm"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Déconnexion
            </Button>
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="lg:hidden p-2 text-white hover:text-primary transition-colors"
            aria-label="Menu"
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="lg:hidden border-t border-gray-800 py-4">
            <div className="flex flex-col gap-2">
              {navItems.map((item) => {
                const Icon = item.icon
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMenuOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-primary text-black'
                        : 'hover:bg-gray-800'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </Link>
                )
              })}
              <Button
                variant="ghost"
                onClick={() => {
                  setIsMenuOpen(false)
                  signOut({ callbackUrl: '/admin/login' })
                }}
                className="text-white hover:bg-gray-800 justify-start"
              >
                <LogOut className="w-5 h-5 mr-3" />
                Déconnexion
              </Button>
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}

