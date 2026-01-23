'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Calendar, QrCode, Home } from 'lucide-react'

export function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center bg-gradient-to-b from-black via-black to-gray-900 text-white">
      <div className="absolute inset-0 bg-[url('/hero-bg.jpg')] bg-cover bg-center opacity-20"></div>
      
      <div className="relative z-10 container mx-auto px-4 text-center animate-fade-in pt-20 md:pt-0">
        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-7xl font-playfair font-bold mb-4 md:mb-6 px-2">
          Une Expérience
          <span className="block text-primary mt-2">Culinaire Exceptionnelle</span>
        </h1>
        <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-gray-300 mb-6 md:mb-8 max-w-2xl mx-auto px-4">
          Découvrez les saveurs authentiques de la Côte d'Ivoire dans un cadre raffiné et chaleureux
        </p>
        
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-center px-4">
          <Link 
            href="/reservation"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md h-11 px-6 md:px-8 text-sm font-medium bg-primary text-black hover:bg-primary/90 transition-colors"
          >
            <Calendar className="w-4 h-4 md:w-5 md:h-5" />
            Réserver une table
          </Link>
          <Link 
            href="/commander"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md h-11 px-6 md:px-8 text-sm font-medium border border-primary bg-background text-primary hover:bg-primary hover:text-black transition-colors"
          >
            <QrCode className="w-4 h-4 md:w-5 md:h-5" />
            Commander à table
          </Link>
          <Link 
            href="/menu"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md h-11 px-6 md:px-8 text-sm font-medium bg-white text-black hover:bg-gray-100 transition-colors"
          >
            <Home className="w-4 h-4 md:w-5 md:h-5" />
            Faites-vous livrer à domicile
          </Link>
        </div>
      </div>

      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
        <div className="w-6 h-10 border-2 border-primary rounded-full flex justify-center">
          <div className="w-1 h-3 bg-primary rounded-full mt-2"></div>
        </div>
      </div>
    </section>
  )
}

