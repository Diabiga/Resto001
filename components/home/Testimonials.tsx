'use client'

import { useState, useEffect } from 'react'
import { Star, ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

const testimonials = [
  {
    name: 'Marie Kouassi',
    role: 'Cliente régulière',
    content: 'Un restaurant exceptionnel ! Les plats sont délicieux et le service impeccable. Je recommande vivement.',
    rating: 5,
  },
  {
    name: 'Jean-Baptiste Yapi',
    role: 'Entrepreneur',
    content: 'L\'ambiance est parfaite pour un dîner d\'affaires. La cuisine est raffinée et les prix sont raisonnables.',
    rating: 5,
  },
  {
    name: 'Aminata Diallo',
    role: 'Influenceuse',
    content: 'Une expérience culinaire inoubliable ! Les spécialités africaines sont à tomber. Photos garanties !',
    rating: 5,
  },
  {
    name: 'Koffi Traoré',
    role: 'Chef d\'entreprise',
    content: 'Service rapide et efficace. Parfait pour les déjeuners d\'affaires. La qualité des produits est au rendez-vous.',
    rating: 5,
  },
  {
    name: 'Fatou Sarr',
    role: 'Étudiante',
    content: 'Des prix abordables pour une qualité premium. L\'ambiance est chaleureuse et l\'accueil très sympathique.',
    rating: 5,
  },
  {
    name: 'Yves Koné',
    role: 'Famille',
    content: 'Idéal pour les repas en famille ! Les enfants ont adoré et nous avons passé un excellent moment. À refaire !',
    rating: 5,
  },
  {
    name: 'Sophie Bamba',
    role: 'Food blogger',
    content: 'Une découverte culinaire extraordinaire ! Chaque plat est une œuvre d\'art. Mes followers vont adorer.',
    rating: 5,
  },
  {
    name: 'Paul Kouamé',
    role: 'Client fidèle',
    content: 'Je viens régulièrement et je ne me lasse jamais. La variété du menu et la constance de la qualité sont remarquables.',
    rating: 5,
  },
  {
    name: 'Aissatou Diabaté',
    role: 'Professionnelle',
    content: 'Un cadre élégant et moderne. Parfait pour recevoir des clients. Le service est irréprochable.',
    rating: 5,
  },
  {
    name: 'Marc Assalé',
    role: 'Touriste',
    content: 'En visite à Abidjan, j\'ai découvert ce restaurant par hasard. Quelle belle surprise ! Une expérience authentique.',
    rating: 5,
  },
]

export function Testimonials() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [itemsPerView, setItemsPerView] = useState(3)

  // Calculer le nombre d'éléments par vue selon la taille de l'écran
  useEffect(() => {
    const updateItemsPerView = () => {
      if (window.innerWidth >= 1024) {
        setItemsPerView(3) // lg: 3 items
      } else if (window.innerWidth >= 768) {
        setItemsPerView(2) // md: 2 items
      } else {
        setItemsPerView(1) // sm: 1 item
      }
    }

    updateItemsPerView()
    window.addEventListener('resize', updateItemsPerView)
    return () => window.removeEventListener('resize', updateItemsPerView)
  }, [])

  const getMaxIndex = () => Math.max(0, testimonials.length - itemsPerView)
  
  // Réinitialiser l'index si nécessaire quand itemsPerView change
  useEffect(() => {
    const newMaxIndex = getMaxIndex()
    if (currentIndex > newMaxIndex) {
      setCurrentIndex(newMaxIndex)
    }
  }, [itemsPerView, currentIndex])

  const nextSlide = () => {
    setCurrentIndex((prev) => {
      const max = getMaxIndex()
      return prev >= max ? 0 : prev + 1
    })
  }

  const prevSlide = () => {
    setCurrentIndex((prev) => {
      const max = getMaxIndex()
      return prev <= 0 ? max : prev - 1
    })
  }

  const goToSlide = (index: number) => {
    const max = getMaxIndex()
    setCurrentIndex(Math.min(index, max))
  }

  // Auto-play du carrousel
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => {
        const currentMaxIndex = Math.max(0, testimonials.length - itemsPerView)
        return prev >= currentMaxIndex ? 0 : prev + 1
      })
    }, 5000) // Change toutes les 5 secondes

    return () => clearInterval(interval)
  }, [itemsPerView])

  return (
    <section className="py-12 md:py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl md:text-4xl lg:text-5xl font-playfair font-bold text-center mb-8 md:mb-12">
          Ce que disent nos clients
        </h2>
        
        <div className="relative">
          {/* Boutons de navigation */}
          <Button
            variant="outline"
            size="icon"
            className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg hover:bg-gray-50"
            onClick={prevSlide}
            aria-label="Commentaire précédent"
          >
            <ChevronLeft className="w-6 h-6" />
          </Button>

          <Button
            variant="outline"
            size="icon"
            className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg hover:bg-gray-50"
            onClick={nextSlide}
            aria-label="Commentaire suivant"
          >
            <ChevronRight className="w-6 h-6" />
          </Button>

          {/* Conteneur du carrousel */}
          <div className="overflow-hidden mx-12">
            <div
              className="flex transition-transform duration-500 ease-in-out"
              style={{
                transform: `translateX(-${currentIndex * (100 / itemsPerView)}%)`,
              }}
            >
              {testimonials.map((testimonial, index) => (
                <div
                  key={index}
                  className="flex-shrink-0 px-2 md:px-3"
                  style={{ width: `${100 / itemsPerView}%` }}
                >
                  <div className="bg-white p-6 rounded-lg shadow-lg hover:shadow-xl transition-shadow h-full">
                    <div className="flex gap-1 mb-4">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star key={i} className="w-5 h-5 fill-primary text-primary" />
                      ))}
                    </div>
                    <p className="text-gray-600 mb-4 italic">"{testimonial.content}"</p>
                    <div>
                      <p className="font-semibold">{testimonial.name}</p>
                      <p className="text-sm text-gray-500">{testimonial.role}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Indicateurs de pagination */}
          <div className="flex justify-center gap-2 mt-8">
            {Array.from({ length: getMaxIndex() + 1 }).map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className={`h-2 rounded-full transition-all ${
                  index === currentIndex
                    ? 'w-8 bg-primary'
                    : 'w-2 bg-gray-300 hover:bg-gray-400'
                }`}
                aria-label={`Aller au slide ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}


