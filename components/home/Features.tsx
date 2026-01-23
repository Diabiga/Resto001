import { Calendar, QrCode, Utensils, Heart } from 'lucide-react'

const features = [
  {
    icon: Calendar,
    title: 'Réservation en ligne',
    description: 'Réservez votre table en quelques clics, 24/7',
  },
  {
    icon: QrCode,
    title: 'Commande via QR code',
    description: 'Commandez directement depuis votre table avec un simple scan',
  },
  {
    icon: Utensils,
    title: 'Menu varié',
    description: 'Découvrez nos spécialités africaines et internationales',
  },
  {
    icon: Heart,
    title: 'Service premium',
    description: 'Un accueil chaleureux et un service attentionné',
  },
]

export function Features() {
  return (
    <section className="py-12 md:py-20 bg-black text-white">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl md:text-4xl lg:text-5xl font-playfair font-bold text-center mb-8 md:mb-12">
          Pourquoi nous choisir ?
        </h2>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 lg:gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon
            return (
              <div
                key={index}
                className="text-center p-4 md:p-6 rounded-lg bg-gray-900 hover:bg-gray-800 transition-colors animate-fade-in"
              >
                <div className="inline-flex items-center justify-center w-12 h-12 md:w-16 md:h-16 rounded-full bg-primary/20 mb-3 md:mb-4">
                  <Icon className="w-6 h-6 md:w-8 md:h-8 text-primary" />
                </div>
                <h3 className="text-lg md:text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm md:text-base text-gray-400">{feature.description}</p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}


