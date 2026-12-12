import { useLayoutEffect, useRef } from 'react'
import { gsap, reducedMotion, finePointer, scrollToTarget } from '../lib/motion'
import { Chars, Words } from './Split'

export default function Hero({ ready }) {
  const root = useRef(null)

  // Entrance, once the intro has lifted.
  useLayoutEffect(() => {
    if (!ready) return
    const ctx = gsap.context(() => {
      if (reducedMotion()) return
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
      tl.from('.h-name .char', { yPercent: 115, rotate: 12, duration: 1.4, stagger: 0.04 })
        .from('.h-meta .word', { yPercent: 110, duration: 1, stagger: 0.02 }, 0.3)
        .from('.h-intro .word', { yPercent: 110, opacity: 0, duration: 1, stagger: 0.012 }, 0.45)
        .from('.h-cue', { opacity: 0, y: 20, duration: 1 }, 0.8)
    }, root)
    return () => ctx.revert()
  }, [ready])

  // As you scroll away, the letters scatter upward and the hero sinks back.
  useLayoutEffect(() => {
    if (reducedMotion()) return
    const ctx = gsap.context(() => {
      const chars = gsap.utils.toArray('.h-name .char')
      gsap.to(chars, {
        yPercent: () => -60 - Math.random() * 160,
        rotate: () => gsap.utils.random(-35, 35),
        opacity: 0,
        stagger: { each: 0.02, from: 'center' },
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: 0.8 },
      })
      gsap.to('.h-fade', {
        opacity: 0,
        y: -80,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: '60% top', scrub: true },
      })
    }, root)
    return () => ctx.revert()
  }, [])

  // Letters jump when the mouse brushes them.
  useLayoutEffect(() => {
    if (!finePointer() || reducedMotion()) return
    const chars = root.current.querySelectorAll('.h-name .char')
    const enter = (e) =>
      gsap
        .timeline()
        .to(e.currentTarget, { yPercent: -18, color: '#ff5a1f', duration: 0.25, ease: 'power3.out' })
        .to(e.currentTarget, { yPercent: 0, color: '', duration: 0.9, ease: 'elastic.out(1, 0.3)' })
    chars.forEach((c) => c.addEventListener('pointerenter', enter))
    return () => chars.forEach((c) => c.removeEventListener('pointerenter', enter))
  }, [])

  return (
    <section id="top" ref={root} className="relative flex min-h-[100svh] flex-col justify-end px-4 pb-10 pt-28 sm:px-8 sm:pb-14">
      <p className="h-meta h-fade mb-6 font-mono text-[11px] uppercase tracking-[0.2em] text-chalk-dim sm:text-xs">
        <Words masked text="B.Tech IT · VJTI Mumbai · Second year · Builder" />
      </p>
      <h1 className="h-name font-display font-extrabold uppercase leading-[0.82] tracking-[-0.03em]">
        <Chars text="Shriyans" className="block text-[18.5vw] sm:text-[15vw]" />
        <Chars text="Bharuka" className="block text-[18.5vw] text-ember sm:ml-[18vw] sm:text-[15vw]" />
      </h1>
      <div className="h-fade mt-8 flex flex-col gap-8 sm:mt-10 sm:flex-row sm:items-end sm:justify-between">
        <p className="h-intro max-w-[34rem] text-lg leading-relaxed text-chalk-dim sm:text-xl">
          <Words
            masked
            text="I build things and then keep them running. This page is my route so far. Scroll, and the train moves."
          />
        </p>
        <button
          type="button"
          onClick={() => scrollToTarget('#idea')}
          data-magnetic
          data-cursor="Ride"
          className="h-cue group flex items-center gap-4 self-start font-mono text-xs uppercase tracking-[0.2em] text-chalk"
        >
          <span className="relative grid h-16 w-16 place-items-center rounded-full border border-white/20 transition-colors group-hover:border-ember">
            <span className="block h-6 w-[2px] overflow-hidden bg-white/10">
              <span className="block h-full w-full animate-[cue_1.6s_ease-in-out_infinite] bg-ember motion-reduce:animate-none" />
            </span>
          </span>
          Start the ride
        </button>
      </div>
    </section>
  )
}
