import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import Preloader from './components/Preloader'
import Cursor from './components/Cursor'
import Nav from './components/Nav'
import Hero from './components/Hero'
import Manifesto from './components/Manifesto'
import Marquee from './components/Marquee'
import Journey from './components/Journey'
import Numbers from './components/Numbers'
import OffTheMap from './components/OffTheMap'
import Contact from './components/Contact'
import { ScrollTrigger, startSmoothScroll, stopScroll, resumeScroll } from './lib/motion'

const Scene = lazy(() => import('./scene/Scene'))

export default function App() {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const stop = startSmoothScroll()
    return stop
  }, [])

  useEffect(() => {
    if (ready) {
      document.body.classList.remove('is-loading')
      resumeScroll()
      // fonts change text sizes, so measure again once they are in
      document.fonts?.ready.then(() => ScrollTrigger.refresh())
    } else {
      stopScroll()
    }
  }, [ready])

  const done = useCallback(() => setReady(true), [])

  return (
    <>
      <a
        href="#route"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-20 focus:z-[100] focus:rounded-full focus:bg-ember focus:px-4 focus:py-2 focus:text-night"
      >
        Skip to the projects
      </a>
      <Preloader onDone={done} />
      <Suspense fallback={null}>
        <Scene />
      </Suspense>
      <div className="grain" aria-hidden="true" />
      <Cursor />
      <Nav />
      <main className="relative z-10">
        <Hero ready={ready} />
        <Manifesto />
        <Marquee />
        <Journey />
        <Numbers />
        <OffTheMap />
        <Contact />
      </main>
    </>
  )
}
