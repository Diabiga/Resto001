'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { QrCode, ArrowRight, Home, Utensils } from 'lucide-react'
import Link from 'next/link'

interface Table {
  id: string
  number: number
  capacity: number
}

interface CommandSectionProps {
  tables: Table[]
}

export function CommandSection({ tables }: CommandSectionProps) {
  return (
    <div className="container mx-auto px-4 py-6 md:py-12">
      {/* Option Livraison à domicile */}
      <div className="mb-8 md:mb-12">
        <Card className="border-2 border-primary hover:shadow-xl transition-shadow">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-primary/10 rounded-lg">
                  <Home className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-2xl md:text-3xl">Livraison à domicile</CardTitle>
                  <CardDescription className="text-base">
                    Commandez et recevez vos plats chez vous
                  </CardDescription>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Link href="/menu">
              <Button className="w-full" size="lg">
                <Utensils className="w-5 h-5 mr-2" />
                Voir le menu et commander
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      <div className="mb-6 md:mb-8 text-center">
        <h2 className="text-2xl md:text-3xl font-playfair font-bold mb-2 md:mb-4">
          Ou commander à table
        </h2>
        <p className="text-sm md:text-base text-gray-600 px-4">
          Sélectionnez votre table pour accéder au menu et commander
        </p>
      </div>

      {tables.length === 0 ? (
        <div className="text-center py-12 md:py-20">
          <h3 className="text-xl md:text-2xl font-playfair font-bold mb-3 md:mb-4 text-gray-800">
            Aucune table disponible
          </h3>
          <p className="text-sm md:text-base text-gray-600 px-4">
            Les tables seront bientôt disponibles. Contactez le restaurant pour plus d'informations.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {tables.map((table) => (
            <Card key={table.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-2xl">Table {table.number}</CardTitle>
                  <QrCode className="w-8 h-8 text-primary" />
                </div>
                <CardDescription>
                  Capacité : {table.capacity} personnes
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link href={`/table/${table.id}`}>
                  <Button className="w-full">
                    Commander
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <div className="mt-12 bg-primary/10 rounded-lg p-8 text-center">
        <QrCode className="w-16 h-16 mx-auto mb-4 text-primary" />
        <h3 className="text-2xl font-playfair font-bold mb-4">
          Vous avez un QR code ?
        </h3>
        <p className="text-gray-600 mb-6">
          Scannez le QR code sur votre table avec votre smartphone pour accéder directement au menu
        </p>
        <p className="text-sm text-gray-500">
          Le QR code est disponible sur chaque table du restaurant
        </p>
      </div>
    </div>
  )
}


