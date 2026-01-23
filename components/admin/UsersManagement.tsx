'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Plus, Edit, Trash2, UserPlus } from 'lucide-react'
import toast from 'react-hot-toast'
import { AddUserForm } from './AddUserForm'
import { useRouter } from 'next/navigation'

interface User {
  id: string
  name: string
  email: string
  role: string
  createdAt: Date
}

interface UsersManagementProps {
  users: User[]
}

export function UsersManagement({ users: initialUsers }: UsersManagementProps) {
  const router = useRouter()
  const [users, setUsers] = useState(initialUsers)
  const [showAddUser, setShowAddUser] = useState(false)

  const handleRefresh = () => {
    router.refresh()
    setShowAddUser(false)
  }

  const handleDeleteUser = async (userId: string, userName: string) => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer l'utilisateur ${userName} ?`)) return

    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE',
      })

      if (!response.ok) throw new Error('Erreur lors de la suppression')

      toast.success('Utilisateur supprimé avec succès')
      setUsers((prev) => prev.filter((u) => u.id !== userId))
    } catch (error) {
      toast.error('Erreur lors de la suppression')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button onClick={() => setShowAddUser(!showAddUser)}>
          <UserPlus className="w-4 h-4 mr-2" />
          {showAddUser ? 'Annuler' : 'Ajouter un utilisateur'}
        </Button>
      </div>

      {showAddUser && (
        <AddUserForm onSuccess={handleRefresh} />
      )}

      <Card>
        <CardHeader>
          <CardTitle>Liste des utilisateurs</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {users.map((user) => (
              <div
                key={user.id}
                className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 md:p-4 border rounded-lg gap-3 sm:gap-0"
              >
                <div className="flex-1 w-full sm:w-auto">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                    <div className="flex-1">
                      <h3 className="font-semibold text-sm md:text-base">{user.name}</h3>
                      <p className="text-xs md:text-sm text-gray-600">{user.email}</p>
                    </div>
                    <div className="flex items-center gap-2 sm:gap-4 flex-wrap">
                      <span
                        className={`text-xs px-2 md:px-3 py-1 rounded ${
                          user.role === 'ADMIN'
                            ? 'bg-purple-100 text-purple-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {user.role === 'ADMIN' ? 'Administrateur' : 'Staff'}
                      </span>
                      <span className="text-xs text-gray-500">
                        Créé le {new Date(user.createdAt).toLocaleDateString('fr-FR')}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2 w-full sm:w-auto justify-end sm:justify-start">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handleDeleteUser(user.id, user.name)}
                    className="h-9 w-9 md:h-10 md:w-10"
                  >
                    <Trash2 className="w-3 h-3 md:w-4 md:h-4 text-red-500" />
                  </Button>
                </div>
              </div>
            ))}
            {users.length === 0 && (
              <p className="text-gray-500 text-center py-8">Aucun utilisateur</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}


