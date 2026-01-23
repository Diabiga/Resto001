import Image from 'next/image'

export function About() {
  return (
    <section className="py-12 md:py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center">
          <div className="animate-fade-in order-2 md:order-1">
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-playfair font-bold mb-4 md:mb-6">
              Notre Histoire
            </h2>
            <p className="text-base md:text-lg text-gray-600 mb-3 md:mb-4">
              Depuis notre ouverture, nous nous engageons à offrir une expérience culinaire 
              exceptionnelle qui célèbre les saveurs authentiques de la Côte d'Ivoire.
            </p>
            <p className="text-base md:text-lg text-gray-600 mb-3 md:mb-4">
              Notre chef et son équipe sélectionnent avec soin les meilleurs ingrédients locaux 
              pour créer des plats qui racontent une histoire, celle de notre terroir et de notre passion.
            </p>
            <p className="text-base md:text-lg text-gray-600">
              Dans un cadre raffiné et chaleureux, nous vous invitons à découvrir une cuisine 
              qui allie tradition et modernité, pour un moment inoubliable.
            </p>
          </div>
          
          <div className="relative h-64 md:h-[400px] lg:h-[500px] rounded-lg overflow-hidden shadow-2xl order-1 md:order-2">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-black/40"></div>
            <div className="w-full h-full bg-gray-200 flex items-center justify-center">
              <span className="text-gray-400 text-sm md:text-base">Image du restaurant</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}


