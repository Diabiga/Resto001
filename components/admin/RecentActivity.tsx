import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface Reservation {
  id: string
  name: string
  email: string
  guests: number
  date: Date | string
  time: string
  status: string
  table: { number: number } | null
}

interface Order {
  id: string
  status: string
  total: number
  customerName: string
  createdAt: Date | string
  orderType?: string // Type de commande (TABLE ou DELIVERY)
  table: { number: number } | null // Peut être null pour les livraisons
  orderItems: Array<{
    quantity: number
    dish: { name: string }
  }>
}

interface RecentActivityProps {
  reservations: Reservation[]
  orders: Order[]
}

export function RecentActivity({ reservations, orders }: RecentActivityProps) {
  // #region agent log
  fetch('http://127.0.0.1:7243/ingest/2656f2d6-bd44-4bad-bb49-b64e227fdf43',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'components/admin/RecentActivity.tsx:32',message:'RecentActivity received props',data:{ordersCount:orders.length,ordersWithNullTable:orders.filter(o=>!o.table).length,firstOrderHasTable:!!orders[0]?.table,firstOrderTableType:typeof orders[0]?.table},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
  // #endregion
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Réservations récentes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {reservations.length === 0 ? (
              <p className="text-gray-500 text-center py-4">Aucune réservation récente</p>
            ) : (
              reservations.map((reservation) => (
                <div
                  key={reservation.id}
                  className="border-b pb-4 last:border-0 last:pb-0"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-semibold">{reservation.name}</span>
                      <p className="text-sm text-gray-600">
                        {reservation.guests} personnes • {reservation.email}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">
                        {new Date(reservation.date).toLocaleDateString('fr-FR')}
                      </p>
                      <p className="text-xs text-gray-500">{reservation.time}</p>
                    </div>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <span
                      className={`text-xs px-2 py-1 rounded ${
                        reservation.status === 'CONFIRMED'
                          ? 'bg-green-100 text-green-800'
                          : reservation.status === 'CANCELLED'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {reservation.status === 'CONFIRMED'
                        ? 'Confirmée'
                        : reservation.status === 'CANCELLED'
                        ? 'Annulée'
                        : 'En attente'}
                    </span>
                    {reservation.table && (
                      <span className="text-xs text-gray-500">
                        Table {reservation.table.number}
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Commandes récentes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {orders.length === 0 ? (
              <p className="text-gray-500 text-center py-4">Aucune commande récente</p>
            ) : (
              orders.map((order) => {
                // #region agent log
                fetch('http://127.0.0.1:7243/ingest/2656f2d6-bd44-4bad-bb49-b64e227fdf43',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'components/admin/RecentActivity.tsx:101',message:'Processing order in map',data:{orderId:order.id,orderType:order.orderType||'unknown',hasTable:!!order.table,tableValue:order.table,tableType:typeof order.table},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'})}).catch(()=>{});
                // #endregion
                return (
                <div
                  key={order.id}
                  className="border-b pb-4 last:border-0 last:pb-0"
                >
                  <div className="flex justify-between items-start">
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
                      <span className="text-sm font-semibold text-primary">
                        {order.total.toFixed(0)} FCFA
                      </span>
                    </div>
                  </div>
                  <div className="mt-2">
                    <span
                      className={`text-xs px-2 py-1 rounded ${
                        order.status === 'PENDING'
                          ? 'bg-yellow-100 text-yellow-800'
                          : order.status === 'IN_KITCHEN'
                          ? 'bg-orange-100 text-orange-800'
                          : order.status === 'READY'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {order.status === 'PENDING'
                        ? 'En attente'
                        : order.status === 'IN_KITCHEN'
                        ? 'En cuisine'
                        : order.status === 'READY'
                        ? 'Prêt'
                        : order.status}
                    </span>
                  </div>
                </div>
              )})
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}



