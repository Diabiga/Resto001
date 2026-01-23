'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { QrCode, Download, Plus, X } from 'lucide-react'
import { generateQRCode } from '@/lib/qrcode'
import { useState } from 'react'
import { AddTableForm } from './AddTableForm'
import { useRouter } from 'next/navigation'

interface Table {
  id: string
  number: number
  qrCode: string
  capacity: number
  isActive: boolean
}

interface TablesManagementProps {
  tables: Table[]
}

export function TablesManagement({ tables: initialTables }: TablesManagementProps) {
  const router = useRouter()
  const [qrCodes, setQrCodes] = useState<Record<string, string>>({})
  const [showAddTable, setShowAddTable] = useState(false)

  const handleRefresh = () => {
    router.refresh()
    setShowAddTable(false)
  }

  const generateQRCodeForTable = async (table: Table) => {
    try {
      const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000'
      const url = `${baseUrl}/table/${table.id}`
      const qrCodeDataURL = await generateQRCode(url)
      setQrCodes((prev) => ({ ...prev, [table.id]: qrCodeDataURL }))
    } catch (error) {
      console.error('Error generating QR code:', error)
    }
  }

  const downloadQRCode = (tableId: string, tableNumber: number) => {
    const qrCode = qrCodes[tableId]
    if (!qrCode) return

    const link = document.createElement('a')
    link.href = qrCode
    link.download = `table-${tableNumber}-qr-code.png`
    link.click()
  }

  return (
    <div>
      <div className="mb-6">
        <Button onClick={() => setShowAddTable(!showAddTable)}>
          <Plus className="w-4 h-4 mr-2" />
          {showAddTable ? 'Annuler' : 'Créer une nouvelle table'}
        </Button>
      </div>

      {showAddTable && (
        <div className="mb-6">
          <AddTableForm onSuccess={handleRefresh} />
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        {initialTables.map((table) => {
          const tableId = table.id || `table-${table.number}`
          return (
          <Card key={table.id}>
            <CardHeader>
              <CardTitle className="flex justify-between items-center">
                <span>Table {table.number}</span>
                <span
                  className={`text-xs px-2 py-1 rounded ${
                    table.isActive
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}
                >
                  {table.isActive ? 'Active' : 'Inactive'}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-gray-600">Capacité</p>
                <p className="font-semibold">{table.capacity} personnes</p>
              </div>

              <div className="flex flex-col gap-2">
                <Button
                  variant="outline"
                  onClick={() => generateQRCodeForTable(table)}
                  className="w-full"
                >
                  <QrCode className="w-4 h-4 mr-2" />
                  Générer QR Code
                </Button>

                {qrCodes[tableId] && (
                  <>
                    <div className="border rounded-lg p-4 bg-white">
                      <img
                        src={qrCodes[tableId]}
                        alt={`QR Code Table ${table.number}`}
                        className="w-full"
                      />
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => downloadQRCode(tableId, table.number)}
                      className="w-full"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Télécharger
                    </Button>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
          )
        })}
      </div>
    </div>
  )
}

