import { Atmosphere } from './components/Atmosphere'
import { DataCursor } from './components/DataCursor'
import { Hero } from './components/Hero'
import { Nav } from './components/Nav'
import { Bom } from './sections/Bom'
import { Comparison } from './sections/Comparison'
import { Footer } from './sections/Footer'
import { Hardware } from './sections/Hardware'
import { Limitations } from './sections/Limitations'
import { Methods } from './sections/Methods'
import { Problem } from './sections/Problem'
import { Simulator } from './sections/Simulator'
import { TeamRoadmap } from './sections/TeamRoadmap'

export function App() {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:border focus:border-white/30 focus:bg-[#0a0a0b] focus:px-4 focus:py-3 focus:text-ink"
      >
        Skip to content
      </a>
      <Atmosphere />
      <Nav />
      <main id="main" className="relative z-10">
        <Hero />
        <Problem />
        <Comparison />
        <Methods />
        <Simulator />
        <Hardware />
        <Bom />
        <Limitations />
        <TeamRoadmap />
      </main>
      <Footer />
      <DataCursor />
    </>
  )
}
