import { useState } from 'react'
import Header from './components/Header'
import Hero from './components/Hero'
import Legend from './components/Legend'
import Route from './components/Route'
import OffTheMap from './components/OffTheMap'
import Contact from './components/Contact'
import Footer from './components/Footer'

export default function App() {
  const [active, setActive] = useState(null)

  return (
    <div className="min-h-screen bg-paper">
      <a href="#route" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-card focus:px-4 focus:py-2">
        Skip to the route
      </a>
      <Header active={active} />
      <main className="mx-auto max-w-5xl px-5 sm:px-6">
        <Hero />
        <Legend />
        <Route onActiveChange={setActive} />
        <OffTheMap />
        <Contact />
      </main>
      <Footer />
    </div>
  )
}
