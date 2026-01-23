'use client'

import { SessionProvider } from 'next-auth/react'
import { ProtectedRoute } from '@/components/admin/ProtectedRoute'
import { AdminNav } from '@/components/admin/AdminNav'
import { usePathname } from 'next/navigation'

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const isLoginPage = pathname === '/admin/login'

  return (
    <SessionProvider>
      {isLoginPage ? (
        <>{children}</>
      ) : (
        <ProtectedRoute>
          <div className="min-h-screen bg-gray-50">
            <AdminNav />
            <main>{children}</main>
          </div>
        </ProtectedRoute>
      )}
    </SessionProvider>
  )
}



