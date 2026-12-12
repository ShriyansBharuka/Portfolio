import { useEffect, useRef } from 'react'
import { gsap, finePointer, reducedMotion } from '../lib/motion'

// A dot and a trailing ring. The ring grows over anything clickable and shows a word
// for elements with data-cursor. Elements with data-magnetic lean toward the pointer.
export default function Cursor() {
  const dot = useRef(null)
  const ring = useRef(null)
  const label = useRef(null)

  useEffect(() => {
    if (!finePointer() || reducedMotion()) return
    document.documentElement.classList.add('has-cursor')
    const dx = gsap.quickTo(dot.current, 'x', { duration: 0.08 })
    const dy = gsap.quickTo(dot.current, 'y', { duration: 0.08 })
    const rx = gsap.quickTo(ring.current, 'x', { duration: 0.45, ease: 'power3' })
    const ry = gsap.quickTo(ring.current, 'y', { duration: 0.45, ease: 'power3' })
    // Stay hidden until the mouse first moves, so nothing sits in the top corner.
    let shown = false
    const show = (on) => {
      if (shown === on) return
      shown = on
      gsap.to([dot.current, ring.current], { opacity: on ? 1 : 0, duration: 0.25 })
    }

    const move = (e) => {
      if (!shown) {
        gsap.set([dot.current, ring.current], { x: e.clientX, y: e.clientY })
        show(true)
      }
      dx(e.clientX)
      dy(e.clientY)
      rx(e.clientX)
      ry(e.clientY)
    }
    const over = (e) => {
      const t = e.target.closest('a, button, input, [data-cursor]')
      if (!t) return
      const word = t.getAttribute('data-cursor')
      label.current.textContent = word || ''
      gsap.to(ring.current, { scale: word ? 2.6 : 1.7, backgroundColor: word ? '#ff5a1f' : 'rgba(255,90,31,0)', duration: 0.35 })
      gsap.to(dot.current, { scale: 0, duration: 0.2 })
    }
    const out = (e) => {
      const t = e.target.closest('a, button, input, [data-cursor]')
      if (!t || t.contains(e.relatedTarget)) return
      label.current.textContent = ''
      gsap.to(ring.current, { scale: 1, backgroundColor: 'rgba(255,90,31,0)', duration: 0.35 })
      gsap.to(dot.current, { scale: 1, duration: 0.2 })
    }
    const down = () => gsap.to(ring.current, { scale: '-=0.3', duration: 0.15 })
    const up = () => gsap.to(ring.current, { scale: '+=0.3', duration: 0.2 })

    // Magnetic buttons.
    const mags = [...document.querySelectorAll('[data-magnetic]')]
    const magMove = (e) => {
      const el = e.currentTarget
      const r = el.getBoundingClientRect()
      const x = e.clientX - (r.left + r.width / 2)
      const y = e.clientY - (r.top + r.height / 2)
      gsap.to(el, { x: x * 0.35, y: y * 0.35, duration: 0.4, ease: 'power3' })
    }
    const magLeave = (e) => gsap.to(e.currentTarget, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, 0.35)' })
    mags.forEach((el) => {
      el.addEventListener('pointermove', magMove)
      el.addEventListener('pointerleave', magLeave)
    })

    const leave = (e) => !e.relatedTarget && show(false)
    window.addEventListener('pointermove', move)
    document.addEventListener('pointerout', leave)
    document.addEventListener('pointerover', over)
    document.addEventListener('pointerout', out)
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    return () => {
      document.documentElement.classList.remove('has-cursor')
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerout', leave)
      document.removeEventListener('pointerover', over)
      document.removeEventListener('pointerout', out)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
      mags.forEach((el) => {
        el.removeEventListener('pointermove', magMove)
        el.removeEventListener('pointerleave', magLeave)
      })
    }
  }, [])

  return (
    <div aria-hidden="true">
      <div
        ref={ring}
        className="pointer-events-none fixed left-0 top-0 z-[90] -ml-5 -mt-5 flex h-10 w-10 items-center justify-center rounded-full border border-ember opacity-0"
      >
        <span ref={label} className="font-mono text-[5px] font-medium uppercase tracking-widest text-night" />
      </div>
      <div ref={dot} className="pointer-events-none fixed left-0 top-0 z-[90] -ml-1 -mt-1 h-2 w-2 rounded-full bg-ember opacity-0" />
    </div>
  )
}
