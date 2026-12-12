import { useLayoutEffect, useRef, useState } from 'react'
import { contact } from '../data/route'
import { gsap, ScrollTrigger, reducedMotion } from '../lib/motion'
import { Chars } from './Split'

// An orange circle grows out of the bottom of the screen and swallows the page.
export default function Contact() {
  const root = useRef(null)
  const [copied, setCopied] = useState(false)

  useLayoutEffect(() => {
    if (reducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.c-bg',
        { clipPath: 'circle(0% at 50% 100%)' },
        {
          clipPath: 'circle(150% at 50% 100%)',
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'top 15%', scrub: true },
        }
      )
      gsap.from('.c-big .char', {
        yPercent: 120,
        rotate: 10,
        stagger: 0.03,
        duration: 1.2,
        ease: 'expo.out',
        scrollTrigger: { trigger: root.current, start: 'top 40%' },
      })
    }, root)
    return () => ctx.revert()
  }, [])

  // The top bar turns dark once the orange has covered the screen.
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: root.current,
        start: reducedMotion() ? 'top 10%' : 'top 15%',
        onToggle: (self) => document.documentElement.classList.toggle('on-ember', self.isActive),
      })
    }, root)
    return () => ctx.revert()
  }, [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contact.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    } catch {
      window.location.href = `mailto:${contact.email}`
    }
  }

  return (
    <section id="contact" ref={root} className="relative min-h-[100svh] overflow-hidden text-night">
      <div className="c-bg absolute inset-0 bg-ember" />
      <div className="relative flex min-h-[100svh] flex-col justify-center px-4 pb-24 pt-28 sm:px-8 sm:pt-32">
        <p className="font-mono text-xs uppercase tracking-[0.2em]">05 / Next stop</p>
        <h2 className="c-big mt-6 font-display font-extrabold uppercase leading-[0.85] tracking-[-0.03em]">
          <Chars text="Get on" className="block text-[14vw] sm:text-[12vw]" />
          <Chars text="board." className="block text-[14vw] sm:ml-[12vw] sm:text-[12vw]" />
        </h2>
        <p className="mt-8 max-w-[40ch] text-lg font-medium sm:text-xl">{contact.openTo}</p>
        <div className="mt-10 flex flex-wrap items-center gap-4">
          <a
            href={`mailto:${contact.email}`}
            data-magnetic
            data-cursor="Write"
            className="grid h-36 w-36 place-items-center rounded-full bg-night text-center font-display text-lg font-bold leading-tight text-chalk transition-transform sm:h-44 sm:w-44"
          >
            Write
            <br />
            to me
          </a>
          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={copy}
              data-magnetic
              className="min-h-[48px] rounded-full border-2 border-night px-6 text-left font-semibold"
              aria-live="polite"
            >
              {copied ? 'Copied. Talk soon.' : 'Copy my email'}
            </button>
            <div className="flex gap-3">
              <a href={contact.linkedin} target="_blank" rel="noreferrer" data-magnetic className="min-h-[48px] rounded-full border-2 border-night px-6 py-3 font-semibold">
                LinkedIn ↗
              </a>
              <a href={contact.github} target="_blank" rel="noreferrer" data-magnetic className="min-h-[48px] rounded-full border-2 border-night px-6 py-3 font-semibold">
                GitHub ↗
              </a>
            </div>
          </div>
        </div>
      </div>
      <footer className="relative flex flex-col gap-2 border-t border-night/20 px-4 py-6 font-mono text-[11px] uppercase tracking-[0.16em] sm:flex-row sm:justify-between sm:px-8">
        <span>Shriyans Bharuka · VJTI Mumbai · 2025–2029</span>
        <span>Hand-built with React, Three.js and GSAP. The line keeps growing.</span>
      </footer>
    </section>
  )
}
