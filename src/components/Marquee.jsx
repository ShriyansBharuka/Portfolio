import { useLayoutEffect, useRef } from 'react'
import { gsap, ScrollTrigger, reducedMotion } from '../lib/motion'

const ROWS = [
  { items: ['Builds', 'Breaks', 'Fixes', 'Ships'], outline: false },
  { items: ['Python', 'React', 'FastAPI', 'MongoDB', 'XGBoost', 'Next.js', 'MCP', 'Three.js'], outline: true },
]

// Two endless strips running in opposite directions. Scrolling fast speeds them up and skews them.
export default function Marquee() {
  const root = useRef(null)
  useLayoutEffect(() => {
    if (reducedMotion()) return
    const ctx = gsap.context(() => {
      const tracks = gsap.utils.toArray('.marquee-track')
      const loops = tracks.map((t, i) => {
        const dir = i % 2 ? 1 : -1
        return gsap.fromTo(
          t,
          { xPercent: dir === -1 ? 0 : -50 },
          { xPercent: dir === -1 ? -50 : 0, duration: 28 + i * 6, ease: 'none', repeat: -1 }
        )
      })
      const skew = gsap.quickTo(tracks, 'skewX', { duration: 0.5, ease: 'power3' })
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          const v = self.getVelocity()
          const boost = 1 + Math.min(Math.abs(v) / 400, 5)
          loops.forEach((l) => gsap.to(l, { timeScale: boost * Math.sign(v || 1), duration: 0.2, overwrite: true }))
          skew(gsap.utils.clamp(-12, 12, v / -200))
        },
      })
      // ease back to normal speed when scrolling stops
      const settle = setInterval(() => {
        loops.forEach((l) => gsap.to(l, { timeScale: 1, duration: 1 }))
        skew(0)
      }, 400)
      return () => clearInterval(settle)
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={root} aria-hidden="true" className="relative -rotate-2 overflow-hidden border-y border-white/10 bg-night/70 py-6 backdrop-blur-sm sm:py-8">
      {ROWS.map((row, i) => (
        <div key={i} className="overflow-hidden">
          <div className="marquee-track">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex shrink-0 items-center">
                {[...row.items, ...row.items].map((w, j) => (
                  <span key={j} className="flex items-center">
                    <span
                      className={`px-5 font-display text-[10vw] font-extrabold uppercase leading-none sm:text-[6vw] ${
                        row.outline ? 'outline-text' : 'text-chalk'
                      }`}
                    >
                      {w}
                    </span>
                    <span className="h-3 w-3 shrink-0 rounded-full bg-ember sm:h-4 sm:w-4" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      ))}
    </section>
  )
}
