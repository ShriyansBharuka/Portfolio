import { useEffect, useRef } from 'react'
import { stations } from '../data/route'
import Station from './Station'

export default function Route({ onActiveChange }) {
  const routeRef = useRef(null)
  const fillRef = useRef(null)
  const trainRef = useRef(null)
  const activeRef = useRef(undefined)
  const onActiveRef = useRef(onActiveChange)
  onActiveRef.current = onActiveChange

  // The line fills in, and a train rides down it, as you scroll.
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const el = routeRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const mid = window.innerHeight * 0.5
      const p = Math.min(1, Math.max(0, (mid - rect.top) / rect.height))
      if (fillRef.current) fillRef.current.style.transform = `scaleY(${p})`
      if (trainRef.current) trainRef.current.style.top = `${p * 100}%`

      // Which station is the train at? The last one whose top has passed the middle
      // of the screen, or none once the whole route has scrolled past.
      let at = null
      if (rect.top < mid && rect.bottom > mid) {
        for (const st of el.querySelectorAll('.station')) {
          if (st.getBoundingClientRect().top < mid) at = st.dataset.name
          else break
        }
      }
      if (at !== activeRef.current) {
        activeRef.current = at
        onActiveRef.current(at)
      }
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])

  // Stations "arrive" (light up) as they come into view.
  useEffect(() => {
    const els = routeRef.current?.querySelectorAll('.station') ?? []
    const arrive = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.dataset.arrived = 'true'
            arrive.unobserve(e.target)
          }
        }),
      { threshold: 0.35 }
    )
    els.forEach((el) => {
      arrive.observe(el)
    })
    return () => {
      arrive.disconnect()
    }
  }, [])

  return (
    <section id="route" aria-label="Stations, oldest first" className="relative pb-6 pt-10">
      <div ref={routeRef} className="relative">
        {/* track: faint line underneath, solid line fills in on scroll */}
        <div className="absolute bottom-0 left-[21px] top-0 w-2 rounded bg-line-soft" aria-hidden="true" />
        <div
          ref={fillRef}
          className="absolute bottom-0 left-[21px] top-0 w-2 origin-top rounded bg-line"
          style={{ transform: 'scaleY(0)' }}
          aria-hidden="true"
        />
        <div ref={trainRef} className="pointer-events-none absolute left-[25px] z-10" style={{ top: 0 }} aria-hidden="true">
          <div className="h-10 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ink bg-paper shadow-[0_2px_0_#16181d]">
            <div className="mx-auto mt-1.5 h-2 w-2 rounded-full bg-ink" />
            <div className="mx-auto mt-3 h-2 w-2 rounded-full bg-ink" />
          </div>
        </div>

        <ol className="relative flex flex-col gap-7">
          {stations.map((s) => (
            <Station key={s.id} s={s} />
          ))}
        </ol>
      </div>
    </section>
  )
}
