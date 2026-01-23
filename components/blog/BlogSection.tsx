import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Calendar, Clock } from 'lucide-react'

const events = [
  {
    id: 1,
    title: 'Soirée Jazz & Dîner',
    date: '2024-02-15',
    time: '19:00',
    description: 'Venez profiter d\'une soirée musicale avec notre menu spécial et des performances live.',
    image: '/event-jazz.jpg',
  },
  {
    id: 2,
    title: 'Menu du Jour - Spécialités Ivoiriennes',
    date: '2024-02-20',
    time: '12:00',
    description: 'Découvrez notre menu du jour mettant à l\'honneur les saveurs authentiques de la Côte d\'Ivoire.',
    image: '/menu-jour.jpg',
  },
  {
    id: 3,
    title: 'Brunch du Dimanche',
    date: '2024-02-25',
    time: '11:00',
    description: 'Profitez de notre brunch dominical avec une sélection de plats sucrés et salés.',
    image: '/brunch.jpg',
  },
]

export function BlogSection() {
  return (
    <div className="container mx-auto px-4 py-6 md:py-12">
      <div className="mb-8 md:mb-12">
        <h2 className="text-2xl md:text-3xl lg:text-4xl font-playfair font-bold mb-3 md:mb-4">Événements à venir</h2>
        <p className="text-sm md:text-base text-gray-600">
          Ne manquez pas nos prochains événements et animations
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mb-8 md:mb-12">
        {events.map((event) => (
          <Card key={event.id} className="overflow-hidden hover:shadow-lg transition-shadow">
            <div className="h-48 bg-gradient-to-br from-primary/20 to-black/40 flex items-center justify-center">
              <span className="text-gray-400">Image de l'événement</span>
            </div>
            <CardHeader>
              <CardTitle>{event.title}</CardTitle>
              <CardDescription className="flex items-center gap-4 mt-2">
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {new Date(event.date).toLocaleDateString('fr-FR')}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {event.time}
                </span>
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">{event.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="bg-primary/10 rounded-lg p-4 md:p-8 text-center">
        <h3 className="text-xl md:text-2xl font-playfair font-bold mb-3 md:mb-4">Menu du Jour</h3>
        <p className="text-sm md:text-base text-gray-600 mb-4 md:mb-6">
          Découvrez notre sélection spéciale du jour
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Entrée</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-semibold">Salade du Chef</p>
              <p className="text-sm text-gray-600">3 500 FCFA</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Plat</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-semibold">Poulet Braisé</p>
              <p className="text-sm text-gray-600">5 500 FCFA</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Dessert</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-semibold">Tiramisu</p>
              <p className="text-sm text-gray-600">3 000 FCFA</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}


