import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)

export { gsap, ScrollTrigger }

export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const finePointer = () =>
  typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches

export const isSmallScreen = () => typeof window !== 'undefined' && window.innerWidth < 900

// Tiny event bus between the page and the 3D scene.
export const emit = (name, detail) => window.dispatchEvent(new CustomEvent(name, { detail }))
export const on = (name, fn) => {
  const h = (e) => fn(e.detail)
  window.addEventListener(name, h)
  return () => window.removeEventListener(name, h)
}

// Smooth scrolling, kept in step with GSAP's scroll animations.
let lenis = null
export function startSmoothScroll() {
  if (reducedMotion()) return () => {}
  lenis = new Lenis({ lerp: 0.09, smoothWheel: true, anchors: { offset: 0 } })
  lenis.on('scroll', ScrollTrigger.update)
  const tick = (t) => lenis.raf(t * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  return () => {
    gsap.ticker.remove(tick)
    lenis.destroy()
    lenis = null
  }
}
export const stopScroll = () => lenis?.stop()
export const resumeScroll = () => lenis?.start()
export const scrollToTarget = (target) => {
  if (lenis) lenis.scrollTo(target, { duration: 1.6 })
  else document.querySelector(target)?.scrollIntoView()
}
