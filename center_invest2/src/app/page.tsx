import Header from '@/src/components/landing/Header/Header'
import Hero from '@/src/components/landing/Hero/Hero'
import About from '@/src/components/landing/About/About'
import Features from '@/src/components/landing/Features/Features'
import Process from '@/src/components/landing/Process/Process'
import Demo from '@/src/components/landing/Demo/Demo'
import Footer from '@/src/components/landing/Footer/Footer'

export default function Home() {
  return (
    <main>
      <Header />
      <Hero />
      <About />
      <Features />
      <Process />
      <Demo />
      <Footer />
    </main>
  )
}