import { useLayoutEffect, useRef } from 'react'
import { gsap, reducedMotion } from '../lib/motion'

// Real numbers from the route, counting up as they arrive.
const NUMBERS = [
  { n: 99.49, dec: 2, suffix: '', label: 'MHT-CET percentile, the ticket to VJTI' },
  { n: 98.66, dec: 2, suffix: '%', label: 'ANVESH test accuracy across 500 species' },
  { n: 93, dec: 0, suffix: '%', label: 'of planted leaks TargetLeak found' },
  { n: 53, dec: 0, suffix: '', label: "tools in AuditPilot's MCP server" },
]

export default function Numbers() {
  const root = useRef(null)
  useLayoutEffect(() => {
    if (reducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.num-item').forEach((item, i) => {
        const el = item.querySelector('.num-val')
        const o = { v: 0 }
        gsap
          .timeline({ scrollTrigger: { trigger: item, start: 'top 85%' } })
          .from(item, { y: 80, opacity: 0, duration: 1, ease: 'expo.out', delay: (i % 2) * 0.1 })
          .to(
            o,
            {
              v: +el.dataset.n,
              duration: 1.8,
              ease: 'power3.out',
              onUpdate: () => (el.textContent = o.v.toFixed(+el.dataset.dec) + el.dataset.suffix),
            },
            0
          )
          .from(item.querySelector('.num-line'), { scaleX: 0, duration: 1.2, ease: 'expo.out' }, 0.2)
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={root} className="relative px-4 py-[16vh] sm:px-8">
      <p className="mb-12 font-mono text-xs uppercase tracking-[0.2em] text-ember">03 / Along the way</p>
      <div className="grid gap-x-10 gap-y-14 sm:grid-cols-2">
        {NUMBERS.map((x) => (
          <div key={x.label} className="num-item">
            <div
              className="num-val font-display text-[16vw] font-extrabold leading-none tracking-[-0.04em] tabular-nums sm:text-[7.5vw]"
              data-n={x.n}
              data-dec={x.dec}
              data-suffix={x.suffix}
            >
              {x.n.toFixed(x.dec)}
              {x.suffix}
            </div>
            <div className="num-line mt-4 h-px origin-left bg-gradient-to-r from-ember to-transparent" />
            <p className="mt-4 max-w-[28ch] text-chalk-dim">{x.label}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
