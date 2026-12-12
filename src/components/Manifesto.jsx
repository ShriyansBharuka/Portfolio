import { useLayoutEffect, useRef } from 'react'
import { gsap, reducedMotion } from '../lib/motion'
import { Words } from './Split'

const TEXT =
  'Most portfolios are a list. Mine is a route. Every stop is something I shipped, broke, fixed or learned from, and the line is still being laid.'

// Words light up one by one as you scroll through.
export default function Manifesto() {
  const root = useRef(null)
  useLayoutEffect(() => {
    if (reducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.m-text .word',
        { opacity: 0.12 },
        {
          opacity: 1,
          stagger: 0.1,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top 75%', end: 'bottom 55%', scrub: true },
        }
      )
      gsap.from('.m-label', { opacity: 0, x: -30, duration: 1, scrollTrigger: { trigger: root.current, start: 'top 80%' } })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section id="idea" ref={root} className="relative px-4 py-[22vh] sm:px-8">
      <p className="m-label mb-8 font-mono text-xs uppercase tracking-[0.2em] text-ember">01 / The idea</p>
      <p className="m-text max-w-[22ch] font-display text-[7.4vw] font-bold leading-[1.02] tracking-[-0.02em] sm:max-w-[24ch] sm:text-[5.4vw]">
        <Words text={TEXT} />
      </p>
    </section>
  )
}
