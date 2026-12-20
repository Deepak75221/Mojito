import { LenisProvider } from './lib/scroll/LenisProvider'
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion'
import { Navbar } from './components/Navbar'
import { Hero } from './components/Hero'
import { CinematicStory } from './components/cinematic/CinematicStory'
import { StaticStory } from './components/cinematic/StaticStory'
import { Ingredients } from './components/Ingredients'
import { Craft } from './components/Craft'
import { Footer } from './components/Footer'

export default function App() {
  const reducedMotion = usePrefersReducedMotion()

  return (
    <LenisProvider smooth={!reducedMotion}>
      <div className="grain">
        <a
          href="#recipe"
          className="fixed top-3 left-3 z-[70] -translate-y-20 bg-lime px-4 py-2 font-semibold text-night focus:translate-y-0"
        >
          Skip to the recipe
        </a>
        <Navbar />
        <main>
          <Hero />
          {reducedMotion ? <StaticStory /> : <CinematicStory />}
          <Ingredients />
          <Craft />
        </main>
        <Footer />
      </div>
    </LenisProvider>
  )
}
