import Link from 'next/link'
import { Phone, MessageCircle, Mail, MapPin } from 'lucide-react'

export function Footer() {
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '+2250000000000'
  const phoneNumber = process.env.NEXT_PUBLIC_PHONE_NUMBER || '+2250000000000'
  const email = process.env.NEXT_PUBLIC_EMAIL || 'contact@restaurant.com'
  const address = process.env.NEXT_PUBLIC_ADDRESS || 'Abidjan, Côte d\'Ivoire'

  return (
    <footer className="bg-black text-white">
      <div className="container mx-auto px-4 py-8 md:py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          <div>
            <h3 className="text-2xl font-playfair font-bold text-primary mb-4">
              Restaurant Premium
            </h3>
            <p className="text-gray-400">
              Une expérience culinaire exceptionnelle au cœur de la Côte d'Ivoire.
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Navigation</h4>
            <ul className="space-y-2 text-gray-400">
              <li>
                <Link href="/" className="hover:text-primary transition-colors">
                  Accueil
                </Link>
              </li>
              <li>
                <Link href="/menu" className="hover:text-primary transition-colors">
                  Menu
                </Link>
              </li>
              <li>
                <Link href="/reservation" className="hover:text-primary transition-colors">
                  Réservation
                </Link>
              </li>
              <li>
                <Link href="/commander" className="hover:text-primary transition-colors">
                  Commander
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-primary transition-colors">
                  Blog
                </Link>
              </li>
              <li>
                <Link href="/admin/login" className="hover:text-primary transition-colors text-primary/80">
                  Espace Admin
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Contact</h4>
            <ul className="space-y-3 text-gray-400">
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4" />
                <a href={`tel:${phoneNumber}`} className="hover:text-primary transition-colors">
                  {phoneNumber}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4" />
                <a
                  href={`https://wa.me/${whatsappNumber.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-primary transition-colors"
                >
                  WhatsApp
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4" />
                <a href={`mailto:${email}`} className="hover:text-primary transition-colors">
                  {email}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                <span>{address}</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Horaires</h4>
            <ul className="space-y-2 text-gray-400">
              <li>Lun - Ven: 12h - 23h</li>
              <li>Samedi: 12h - 00h</li>
              <li>Dimanche: 12h - 22h</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
          <p>&copy; {new Date().getFullYear()} Restaurant Premium. Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  )
}

