import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { ScrollProgress } from './components/ScrollProgress'
import { SignalLayer } from './motion/SignalLayer'
import { useMagnetic } from './motion/useMagnetic'
import { useScrollReveal } from './motion/useScrollReveal'
import { useHashScroll } from './hooks/useHashScroll'
import { Hero } from './sections/Hero'
import { About } from './sections/About'
import { Capabilities } from './sections/Capabilities'
import { Work } from './sections/Work'
import { Language } from './sections/Language'
import { Experience } from './sections/Experience'
import { Contact } from './sections/Contact'

function App() {
  useScrollReveal()
  useMagnetic()
  useHashScroll()

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <ScrollProgress />
      <Header />

      <div id="page-wrapper">
        <SignalLayer />
        <main id="main">
          <Hero />
          <About />
          <Capabilities />
          <Work />
          <Language />
          <Experience />
          <Contact />
        </main>
        <Footer />
      </div>
    </>
  )
}

export default App
