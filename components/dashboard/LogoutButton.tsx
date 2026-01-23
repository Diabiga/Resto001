'use client'

import { signOut } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { LogOut } from 'lucide-react'

export function LogoutButton() {
  return (
    <Button
      variant="ghost"
      onClick={() => signOut({ callbackUrl: '/dashboard/login' })}
      className="text-white hover:bg-gray-800"
    >
      <LogOut className="w-4 h-4 mr-2" />
      Déconnexion
    </Button>
  )
}
