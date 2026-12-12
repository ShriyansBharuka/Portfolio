import { useEffect, useRef, useState } from 'react'
import { stations } from '../data/route'
import { on, reducedMotion, isSmallScreen, finePointer } from '../lib/motion'

function webglOk() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

// Fixed full-screen 3D background. Loaded after first paint so the page itself is fast.
export default function Scene() {
  const canvasRef = useRef(null)
  const [failed, setFailed] = useState(false)
  const [why, setWhy] = useState('')

  useEffect(() => {
    if (!webglOk()) {
      setWhy('no webgl')
      setFailed(true)
      return
    }
    let world
    let cancelled = false
    const cleanups = []
    import('./world').then(({ createWorld }) => {
      if (cancelled || !canvasRef.current) return
      try {
        world = createWorld(canvasRef.current, {
          stations,
          reduced: reducedMotion(),
          small: isSmallScreen(),
        })
      } catch (err) {
        console.error(err)
        setWhy(String(err && err.message))
        setFailed(true)
        return
      }
      // Before the route the camera glides to the first station; along the route it
      // follows the cards; after it, it rolls on to the end of the line.
      const onScroll = () => {
        const y = window.scrollY
        const max = document.documentElement.scrollHeight - window.innerHeight
        const b = window.__lineBounds
        if (!b || !(b.end > b.start)) return world.setProgress(max > 0 ? y / max : 0)
        if (y < b.start) world.setRide('pre', b.start > 0 ? y / b.start : 1)
        else if (y <= b.end) world.setRide('route', (y - b.start) / (b.end - b.start))
        else world.setRide('post', max > b.end ? (y - b.end) / (max - b.end) : 1)
      }
      onScroll()
      window.addEventListener('scroll', onScroll, { passive: true })
      cleanups.push(on('line:bounds', onScroll))
      cleanups.push(() => window.removeEventListener('scroll', onScroll))
      if (finePointer() && !reducedMotion()) {
        const onMove = (e) => world.setMouse((e.clientX / window.innerWidth) * 2 - 1, -((e.clientY / window.innerHeight) * 2 - 1))
        window.addEventListener('pointermove', onMove)
        cleanups.push(() => window.removeEventListener('pointermove', onMove))
      }
      cleanups.push(on('line:station-zero', () => world.revealZero()))
      requestAnimationFrame(() => canvasRef.current?.classList.add('opacity-100'))
    })
    return () => {
      cancelled = true
      cleanups.forEach((f) => f())
      world?.dispose()
    }
  }, [])

  return (
    <>
    {why && typeof location !== 'undefined' && location.search.includes('debug') && (
      <p className="fixed left-2 top-24 z-[95] bg-night p-2 font-mono text-xs text-ember">Scene problem: {why}</p>
    )}
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
      {failed ? (
        <div className="h-full w-full bg-[radial-gradient(ellipse_at_30%_20%,#2a1208_0%,#08090c_55%)]" />
      ) : (
        <canvas ref={canvasRef} className="h-full w-full opacity-0 transition-opacity duration-[1500ms]" />
      )}
      {/* darken the edges so text on top stays readable */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(8,9,12,0.75)_100%)]" />
    </div>
    </>
  )
}
