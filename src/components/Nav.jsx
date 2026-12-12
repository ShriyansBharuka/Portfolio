import { useEffect, useRef, useState } from 'react'
import { gsap, on, scrollToTarget } from '../lib/motion'

// Fixed top bar. The middle pill says which station you are at and rolls when it changes.
export default function Nav() {
  const [where, setWhere] = useState('Departure')
  const textRef = useRef(null)
  const bar = useRef(null)
  const roll = useRef(null)

  useEffect(
    () =>
      on('line:active', (name) => {
        const next = name || 'Departure'
        if (!textRef.current) return setWhere(next)
        roll.current?.kill()
        roll.current = gsap
          .timeline()
          .to(textRef.current, { yPercent: -110, duration: 0.25, ease: 'power2.in' })
          .add(() => setWhere(next))
          .fromTo(textRef.current, { yPercent: 110 }, { yPercent: 0, duration: 0.35, ease: 'power3.out' })
      }),
    []
  )

  useEffect(() => {
    gsap.fromTo(bar.current, { yPercent: -120 }, { yPercent: 0, duration: 1, delay: 0.4, ease: 'expo.out' })
  }, [])

  const go = (e, target) => {
    e.preventDefault()
    scrollToTarget(target)
  }

  return (
    <header ref={bar} className="fixed inset-x-0 top-0 z-50 px-4 pt-4 sm:px-8 sm:pt-6">
      <div className="flex items-center justify-between gap-3">
        <a
          href="#top"
          onClick={(e) => go(e, '#top')}
          data-magnetic
          className="grid h-11 w-11 place-items-center rounded-full bg-ember font-display text-sm font-extrabold text-night transition-colors duration-500 [.on-ember_&]:bg-night [.on-ember_&]:text-ember"
          aria-label="Back to the top"
        >
          SB
        </a>
        <div className="flex min-w-0 items-center gap-2 rounded-full border border-white/10 bg-night/85 px-4 py-2 backdrop-blur-md">
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ember opacity-60 motion-reduce:animate-none" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-ember" />
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-chalk-mute">Now at</span>
          <span className="mask max-w-[38vw] sm:max-w-none">
            <span ref={textRef} className="block truncate font-mono text-[11px] uppercase tracking-[0.14em] text-chalk" aria-live="polite">
              {where}
            </span>
          </span>
        </div>
        <a
          href="#contact"
          onClick={(e) => go(e, '#contact')}
          data-magnetic
          className="hidden rounded-full border border-white/20 bg-night/85 px-5 py-2.5 backdrop-blur-md text-sm font-semibold transition-colors duration-500 hover:border-ember hover:text-ember sm:inline-block [.on-ember_&]:border-night [.on-ember_&]:bg-night [.on-ember_&]:text-chalk"
        >
          Get on board
        </a>
      </div>
    </header>
  )
}
