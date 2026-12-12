import { useLayoutEffect, useRef, useState } from 'react'
import { gsap, reducedMotion } from '../lib/motion'
import { Chars } from './Split'

// A short intro: a counter runs to 100 while the name rises, then two panels lift away.
// Plays once per visit.
export default function Preloader({ onDone }) {
  const root = useRef(null)
  const num = useRef(null)
  const [gone, setGone] = useState(false)

  useLayoutEffect(() => {
    let seen = false
    try {
      seen = sessionStorage.getItem('line-intro') === '1'
    } catch {}
    if (seen || reducedMotion()) {
      setGone(true)
      onDone()
      return
    }
    const ctx = gsap.context(() => {
      const count = { v: 0 }
      const tl = gsap.timeline({
        onComplete: () => {
          try {
            sessionStorage.setItem('line-intro', '1')
          } catch {}
          setGone(true)
        },
      })
      tl.from('.pl-name .char', { yPercent: 110, duration: 0.9, stagger: 0.03, ease: 'expo.out' }, 0)
        .to(count, {
          v: 100,
          duration: 1.5,
          ease: 'power2.inOut',
          onUpdate: () => {
            if (num.current) num.current.textContent = String(Math.round(count.v)).padStart(3, '0')
          },
        }, 0)
        .fromTo('.pl-bar', { scaleX: 0 }, { scaleX: 1, duration: 1.5, ease: 'power2.inOut' }, 0)
        .to('.pl-name .char', { yPercent: -110, duration: 0.6, stagger: 0.015, ease: 'expo.in' }, 1.6)
        .add(() => onDone(), 2.0)
        .to('.pl-panel', { yPercent: -100, duration: 1.0, stagger: 0.08, ease: 'expo.inOut' }, 1.95)
    }, root)
    return () => ctx.revert()
  }, [onDone])

  if (gone) return null
  return (
    <div ref={root} className="fixed inset-0 z-[80]" aria-hidden="true">
      <div className="pl-panel absolute inset-0 bg-ember" />
      <div className="pl-panel absolute inset-0 flex flex-col justify-between bg-night p-6 sm:p-10">
        <div className="flex justify-between font-mono text-xs uppercase tracking-[0.2em] text-chalk-mute">
          <span>Boarding</span>
          <span>VJTI Mumbai</span>
        </div>
        <div className="pl-name font-display text-[10.5vw] font-extrabold uppercase leading-[0.85] tracking-tight sm:text-[9vw]">
          <Chars text="Shriyans" />
          <br />
          <Chars text="Bharuka" className="text-ember" />
        </div>
        <div>
          <div className="mb-3 flex items-end justify-between">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-chalk-mute">Laying the line</span>
            <span ref={num} className="font-display text-5xl font-bold tabular-nums sm:text-7xl">000</span>
          </div>
          <div className="pl-bar h-[2px] origin-left bg-ember" />
        </div>
      </div>
    </div>
  )
}
