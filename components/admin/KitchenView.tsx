'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Clock, ChefHat, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'

interface OrderItem {
  id: string
  quantity: number
  dish: {
    name: string
  }
  notes: string | null
}

interface Order {
  id: string
  status: string
  customerName: string
  createdAt: Date
  orderType?: string // Type de commande (TABLE ou DELIVERY)
  table: {
    number: number
  } | null // Peut être null pour les livraisons
  orderItems: OrderItem[]
}

interface KitchenViewProps {
  orders: Order[]
}

export function KitchenView({ orders: initialOrders }: KitchenViewProps) {
  // #region agent log
  fetch('http://127.0.0.1:7243/ingest/2656f2d6-bd44-4bad-bb49-b64e227fdf43',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'components/admin/KitchenView.tsx:33',message:'KitchenView received orders',data:{ordersCount:initialOrders.length,ordersWithTable:initialOrders.filter(o=>o.table!==null).length,ordersWithoutTable:initialOrders.filter(o=>o.table===null).length},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
  // #endregion
  const [orders, setOrders] = useState(initialOrders)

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
        prev.map((o) => (o.id === orderId ? updatedOrder : o))
      )
      toast.success('Statut mis à jour')
    } catch (error) {
      toast.error('Erreur lors de la mise à jour')
    }
  }

  // Polling pour mettre à jour les commandes
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const response = await fetch('/api/orders?status=PENDING,IN_KITCHEN,READY')
        if (response.ok) {
          const updatedOrders = await response.json()
          setOrders(updatedOrders)
        }
      } catch (error) {
        console.error('Error fetching orders:', error)
      }
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  const groupedOrders = {
    PENDING: orders.filter((o) => o.status === 'PENDING'),
    IN_KITCHEN: orders.filter((o) => o.status === 'IN_KITCHEN'),
    READY: orders.filter((o) => o.status === 'READY'),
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

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
      {/* En attente */}
      <div>
        <h2 className="text-lg md:text-xl font-semibold mb-3 md:mb-4 flex items-center gap-2">
          <Clock className="w-4 h-4 md:w-5 md:h-5 text-yellow-500" />
          En attente ({groupedOrders.PENDING.length})
        </h2>
        <div className="space-y-4">
          {groupedOrders.PENDING.map((order) => (
            <Card key={order.id} className="border-l-4 border-l-yellow-500">
              <CardHeader>
                <CardTitle className="text-lg">{order.table ? `Table ${order.table.number}` : (order.orderType === 'DELIVERY' ? 'Livraison' : 'Sans table')}</CardTitle>
                <p className="text-sm font-medium text-primary">
                  Client: {order.customerName}
                </p>
                <p className="text-xs text-gray-500">
                  {new Date(order.createdAt).toLocaleTimeString('fr-FR')}
                </p>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 mb-4">
                  {order.orderItems.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span>
                        {item.quantity}x {item.dish.name}
                      </span>
                    </div>
                  ))}
                </div>
                <Button
                  onClick={() => updateOrderStatus(order.id, 'IN_KITCHEN')}
                  className="w-full"
                  size="sm"
                >
                  <ChefHat className="w-4 h-4 mr-2" />
                  Prendre en charge
                </Button>
              </CardContent>
            </Card>
          ))}
          {groupedOrders.PENDING.length === 0 && (
            <p className="text-gray-500 text-center py-8">Aucune commande en attente</p>
          )}
        </div>
      </div>

      {/* En cuisine */}
      <div>
        <h2 className="text-lg md:text-xl font-semibold mb-3 md:mb-4 flex items-center gap-2">
          <ChefHat className="w-4 h-4 md:w-5 md:h-5 text-orange-500" />
          En cuisine ({groupedOrders.IN_KITCHEN.length})
        </h2>
        <div className="space-y-4">
          {groupedOrders.IN_KITCHEN.map((order) => (
            <Card key={order.id} className="border-l-4 border-l-orange-500">
              <CardHeader>
                <CardTitle className="text-lg">{order.table ? `Table ${order.table.number}` : (order.orderType === 'DELIVERY' ? 'Livraison' : 'Sans table')}</CardTitle>
                <p className="text-sm font-medium text-primary">
                  Client: {order.customerName}
                </p>
                <p className="text-xs text-gray-500">
                  {new Date(order.createdAt).toLocaleTimeString('fr-FR')}
                </p>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 mb-4">
                  {order.orderItems.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span>
                        {item.quantity}x {item.dish.name}
                      </span>
                    </div>
                  ))}
                </div>
                <Button
                  onClick={() => updateOrderStatus(order.id, 'READY')}
                  className="w-full"
                  size="sm"
                  variant="outline"
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Prêt à servir
                </Button>
              </CardContent>
            </Card>
          ))}
          {groupedOrders.IN_KITCHEN.length === 0 && (
            <p className="text-gray-500 text-center py-8">Aucune commande en cuisine</p>
          )}
        </div>
      </div>

      {/* Prêt */}
      <div>
        <h2 className="text-lg md:text-xl font-semibold mb-3 md:mb-4 flex items-center gap-2">
          <CheckCircle className="w-4 h-4 md:w-5 md:h-5 text-green-500" />
          Prêt ({groupedOrders.READY.length})
        </h2>
        <div className="space-y-4">
          {groupedOrders.READY.map((order) => (
            <Card key={order.id} className="border-l-4 border-l-green-500">
              <CardHeader>
                <CardTitle className="text-lg">{order.table ? `Table ${order.table.number}` : (order.orderType === 'DELIVERY' ? 'Livraison' : 'Sans table')}</CardTitle>
                <p className="text-sm font-medium text-primary">
                  Client: {order.customerName}
                </p>
                <p className="text-xs text-gray-500">
                  {new Date(order.createdAt).toLocaleTimeString('fr-FR')}
                </p>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 mb-4">
                  {order.orderItems.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span>
                        {item.quantity}x {item.dish.name}
                      </span>
                    </div>
                  ))}
                </div>
                <Button
                  onClick={() => updateOrderStatus(order.id, 'SERVED')}
                  className="w-full"
                  size="sm"
                >
                  Marquer comme servi
                </Button>
              </CardContent>
            </Card>
          ))}
          {groupedOrders.READY.length === 0 && (
            <p className="text-gray-500 text-center py-8">Aucune commande prête</p>
          )}
        </div>
      </div>
    </div>
  )
}


