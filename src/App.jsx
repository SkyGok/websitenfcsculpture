import { SculptureDefs } from './components/Sculpture'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Gallery from './components/Gallery'
import HowItWorks from './components/HowItWorks'
import Comparison from './components/Comparison'
import FAQ from './components/FAQ'
import Footer from './components/Footer'

export default function App() {
  return (
    <>
      <a className="skip-link" href="#icerik">İçeriğe geç</a>
      <SculptureDefs />
      <Navbar />
      <main id="icerik">
        <Hero />
        <Gallery />
        <HowItWorks />
        <Comparison />
        <FAQ />
      </main>
      <Footer />
    </>
  )
}
