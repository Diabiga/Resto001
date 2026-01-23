import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { Hero } from '@/components/home/Hero'
import { About } from '@/components/home/About'
import { Testimonials } from '@/components/home/Testimonials'
import { Features } from '@/components/home/Features'

export default function Home() {
  return (
    <div className="min-h-screen">
      <Header />
      <main>
        <Hero />
        <About />
        <Features />
        <Testimonials />
      </main>
      <Footer />
    </div>
  )
}
