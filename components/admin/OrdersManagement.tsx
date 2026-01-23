'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Clock, ChefHat, CheckCircle, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { useEffect, useState } from 'react'

interface OrderItem {
  id: string
  quantity: number
  price: number
  dish: {
    name: string
  }
}

interface Order {
  id: string
  status: string
  total: number
  customerName: string
  createdAt: Date | string
  orderType?: string // Type de commande (TABLE ou DELIVERY)
  table: {
    number: number
  } | null // Peut être null pour les livraisons
  orderItems: OrderItem[]
}

interface OrdersManagementProps {
  orders: Order[]
}

export function OrdersManagement({ orders: initialOrders }: OrdersManagementProps) {
  // Normaliser les dates (convertir les strings en Date si nécessaire)
  const normalizeOrders = (ordersData: Order[]) => {
    return ordersData.map(order => ({
      ...order,
      createdAt: typeof order.createdAt === 'string' ? new Date(order.createdAt) : order.createdAt
    }))
  }
  
  const [orders, setOrders] = useState(normalizeOrders(initialOrders))

  const updateOrderStatus = async (orderId: string, status: string) => {
    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })

      if (!response.ok) throw new Error('Erreur lors de la mise à jour')

      const updatedOrder = await response.json()
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? normalizeOrders([updatedOrder])[0] : o))
      )
      toast.success('Statut mis à jour')
    } catch (error) {
      toast.error('Erreur lors de la mise à jour')
    }
  }

  // Polling pour mettre à jour les commandes en temps réel
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const response = await fetch('/api/orders')
        if (response.ok) {
          const updatedOrders = await response.json()
          setOrders(normalizeOrders(updatedOrders))
        }
      } catch (error) {
        console.error('Error fetching orders:', error)
      }
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  const getStatusButton = (order: Order) => {
    switch (order.status) {
      case 'PENDING':
        return (
          <Button
            size="sm"
            onClick={() => updateOrderStatus(order.id, 'IN_KITCHEN')}
          >
            <ChefHat className="w-4 h-4 mr-2" />
            En cuisine
          </Button>
        )
      case 'IN_KITCHEN':
        return (
          <Button
            size="sm"
            onClick={() => updateOrderStatus(order.id, 'READY')}
          >
            <CheckCircle className="w-4 h-4 mr-2" />
            Prêt
          </Button>
        )
      case 'READY':
        return (
          <Button
            size="sm"
            variant="outline"
            onClick={() => updateOrderStatus(order.id, 'SERVED')}
          >
            <CheckCircle className="w-4 h-4 mr-2" />
            Servi
          </Button>
        )
      default:
        return null
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <Clock className="w-5 h-5 text-yellow-500" />
      case 'IN_KITCHEN':
        return <ChefHat className="w-5 h-5 text-orange-500" />
      case 'READY':
        return <CheckCircle className="w-5 h-5 text-green-500" />
      default:
        return null
    }
  }

  const activeOrders = orders.filter(
    (o) => !['SERVED', 'CANCELLED'].includes(o.status)
  )

  const historyOrders = orders.filter(
    (o) => ['SERVED', 'CANCELLED'].includes(o.status)
  )

  return (
    <div className="space-y-4 md:space-y-6">
      {orders.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center text-gray-500">
            <p className="text-lg mb-2">Aucune commande trouvée</p>
            <p className="text-sm">Les commandes apparaîtront ici une fois créées.</p>
          </CardContent>
        </Card>
      )}
      <div>
        <h2 className="text-xl md:text-2xl font-semibold mb-3 md:mb-4">
          Commandes actives ({activeOrders.length})
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 md:gap-4">
          {activeOrders.map((order) => (
            <Card key={order.id} className="border-l-4 border-l-primary">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>{order.table ? `Table ${order.table.number}` : (order.orderType === 'DELIVERY' ? 'Livraison' : 'Sans table')}</CardTitle>
                    <p className="text-sm font-medium text-primary mt-1">
                      Client: {order.customerName}
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      {new Date(order.createdAt).toLocaleString('fr-FR')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusIcon(order.status)}
                    <span className="text-sm font-semibold">
                      {order.status === 'PENDING'
                        ? 'En attente'
                        : order.status === 'IN_KITCHEN'
                        ? 'En cuisine'
                        : 'Prêt'}
                    </span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 mb-4">
                  {order.orderItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between text-sm"
                    >
                      <span>
                        {item.quantity}x {item.dish.name}
                      </span>
                      <span>{(item.price * item.quantity).toFixed(0)} FCFA</span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between items-center pt-4 border-t">
                  <span className="text-lg font-bold">
                    Total: {order.total.toFixed(0)} FCFA
                  </span>
                  {getStatusButton(order)}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        {activeOrders.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center text-gray-500">
              Aucune commande active
            </CardContent>
          </Card>
        )}
      </div>

      <div>
        <h2 className="text-2xl font-semibold mb-4">
          Historique ({historyOrders.length})
        </h2>
        {historyOrders.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-gray-500">
              Aucune commande dans l'historique
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {historyOrders.slice(0, 10).map((order) => (
              <Card key={order.id}>
                <CardContent className="py-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="font-semibold">{order.table ? `Table ${order.table.number}` : (order.orderType === 'DELIVERY' ? 'Livraison' : 'Sans table')}</span>
                      <p className="text-sm font-medium text-primary">
                        Client: {order.customerName}
                      </p>
                      <p className="text-sm text-gray-600">
                        {order.orderItems.length} article(s) •{' '}
                        {new Date(order.createdAt).toLocaleString('fr-FR')}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">{order.total.toFixed(0)} FCFA</p>
                      <p className="text-sm text-gray-500">
                        {order.status === 'SERVED' ? 'Servi' : 'Annulé'}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}


