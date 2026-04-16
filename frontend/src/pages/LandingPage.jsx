import Navbar from '../components/landing/Navbar'
import Hero from '../components/landing/Hero'
import Stats from '../components/landing/Stats'
import HowItWorks from '../components/landing/HowItWorks'
import Features from '../components/landing/Features'
import DashboardPreview from '../components/landing/DashboardPreview'
import Testimonials from '../components/landing/Testimonials'
import Pricing from '../components/landing/Pricing'
import Waitlist from '../components/landing/Waitlist'
import Footer from '../components/landing/Footer'

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main>
        <Hero />
        <Stats />
        <HowItWorks />
        <Features />
        <DashboardPreview />
        <Testimonials />
        <Pricing />
        <Waitlist />
      </main>
      <Footer />
    </div>
  )
}
