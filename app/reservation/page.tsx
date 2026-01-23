import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { ReservationForm } from '@/components/reservation/ReservationForm'

export default function ReservationPage() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="pt-20">
        <div className="bg-gradient-to-b from-black to-gray-900 text-white py-20">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-5xl md:text-6xl font-playfair font-bold mb-4">
              Réserver une Table
            </h1>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              Réservez votre table en quelques clics et profitez d'une expérience culinaire exceptionnelle
            </p>
          </div>
        </div>
        <ReservationForm />
      </main>
      <Footer />
    </div>
  )
}



