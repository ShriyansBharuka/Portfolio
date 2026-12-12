import { useLayoutEffect, useRef } from 'react'
import { stations } from '../data/route'
import { gsap, ScrollTrigger, emit, reducedMotion, finePointer } from '../lib/motion'

const KIND = {
  origin: { label: 'Origin', dot: 'bg-origin', text: 'text-origin', border: 'border-origin/40' },
  main: { label: 'Main line', dot: 'bg-ember', text: 'text-ember', border: 'border-ember/40' },
  branch: { label: 'Hackathon branch', dot: 'bg-branch', text: 'text-branch', border: 'border-branch/40' },
  next: { label: 'Open end', dot: 'bg-chalk', text: 'text-chalk', border: 'border-white/30' },
}

const stops = stations.filter((s) => s.kind !== 'next').length

function parseMetric(v) {
  const m = String(v).match(/^([\d.]+)(.*)$/)
  if (!m) return null
  const decimals = (m[1].split('.')[1] || '').length
  return { n: parseFloat(m[1]), suffix: m[2], decimals }
}

function Panel({ s, i }) {
  const k = KIND[s.kind]
  const metric = s.metric && parseMetric(s.metric.value)
  return (
    <article
      id={s.id}
      data-name={s.name}
      className="panel relative flex w-full shrink-0 items-center md:h-full md:w-[min(82vw,1100px)] md:px-[4vw] md:pb-6 md:pt-36"
    >
      <div className="relative w-full">
        <span
          className="p-num outline-text pointer-events-none absolute -top-[0.42em] right-0 select-none font-display text-[38vw] font-extrabold leading-none opacity-40 md:-top-[0.35em] md:text-[19vw]"
          aria-hidden="true"
        >
          {String(i + 1).padStart(2, "0")}
        </span>
        <div
          className={`p-card relative overflow-hidden rounded-[28px] border ${k.border} bg-night-2/60 p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_30px_80px_-30px_rgba(0,0,0,0.8)] backdrop-blur-sm [transform-style:preserve-3d] sm:p-10 md:[@media(max-height:820px)]:p-7`}
        >
          <div className="p-glare pointer-events-none absolute inset-0 opacity-0 [background:radial-gradient(600px_circle_at_var(--gx,50%)_var(--gy,50%),rgba(255,255,255,0.09),transparent_40%)]" />
          <div className="p-in flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.18em]">
            <span className={`flex items-center gap-2 ${k.text}`}>
              <span className={`h-2.5 w-2.5 rounded-full ${k.dot}`} />
              {k.label}
            </span>
            <span className="text-chalk-mute">{s.when}</span>
          </div>
          <h3 className="mt-6 md:[@media(max-height:820px)]:mt-3 break-words font-display text-[7.6vw] font-extrabold uppercase leading-[0.95] tracking-[-0.02em] md:text-[clamp(2rem,min(4.6vw,8vh),5rem)]">
            <span className="mask">
              <span className="p-title block">{s.name}</span>
            </span>
          </h3>
          <p className="p-in mt-5 md:[@media(max-height:820px)]:mt-3 max-w-[30ch] font-display text-xl font-semibold leading-snug sm:text-2xl">{s.tagline}</p>
          <div className="mt-6 md:[@media(max-height:820px)]:mt-4 grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-[1.4fr_1fr] md:items-end">
            <p className="p-in max-w-[52ch] leading-relaxed text-chalk-dim">{s.body}</p>
            {metric && (
              <div className="p-in md:text-right">
                <div
                  className="p-metric font-display text-[12vw] font-extrabold leading-none tabular-nums text-ember sm:text-7xl"
                  data-n={metric.n}
                  data-dec={metric.decimals}
                  data-suffix={metric.suffix}
                >
                  {s.metric.value}
                </div>
                <div className="mt-1 font-mono text-[11px] uppercase tracking-[0.16em] text-chalk-mute">{s.metric.label}</div>
              </div>
            )}
          </div>
          <div className="p-in mt-7 md:[@media(max-height:820px)]:mt-4 flex flex-wrap items-center gap-2">
            {s.stack.map((t) => (
              <span key={t} className="rounded-full border border-white/15 px-3 py-1 font-mono text-[11px] text-chalk-dim">
                {t}
              </span>
            ))}
          </div>
          {s.links?.length > 0 && (
            <div className="p-in mt-7 md:[@media(max-height:820px)]:mt-4 flex flex-wrap gap-3">
              {s.links.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  target="_blank"
                  rel="noreferrer"
                  data-magnetic
                  data-cursor="Open"
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-chalk px-5 text-sm font-semibold text-night transition-colors hover:bg-ember"
                >
                  {l.label}
                  <span aria-hidden="true">↗</span>
                  <span className="sr-only"> for {s.name} (opens in a new tab)</span>
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </article>
  )
}

export default function Journey() {
  const root = useRef(null)
  const track = useRef(null)
  const fill = useRef(null)
  const train = useRef(null)

  useLayoutEffect(() => {
    const reduced = reducedMotion()
    // Tell the 3D scene where the route starts and ends on the page, so its camera
    // can stop at the same station as the card on screen.
    const publish = (st) => {
      window.__lineBounds = { start: st.start, end: st.end }
      emit('line:bounds', window.__lineBounds)
    }
    let removeScroll = () => {}
    // On narrow screens a long one-word name (like Aurangabad) can be wider than the card.
    // Shrink just that title until its longest word fits.
    const measure = document.createElement('canvas').getContext('2d')
    const fitTitles = () => {
      root.current?.querySelectorAll('.p-card h3').forEach((h) => {
        h.style.fontSize = ''
        const cs = getComputedStyle(h)
        const card = h.closest('.p-card')
        const ccs = getComputedStyle(card)
        const avail = card.clientWidth - parseFloat(ccs.paddingLeft) - parseFloat(ccs.paddingRight)
        const size = parseFloat(cs.fontSize)
        measure.font = `${cs.fontWeight} ${size}px ${cs.fontFamily}`
        if ('letterSpacing' in measure) measure.letterSpacing = cs.letterSpacing
        const widest = Math.max(...h.textContent.toUpperCase().split(/\s+/).map((w) => measure.measureText(w).width))
        if (avail > 0 && widest > avail) h.style.fontSize = `${Math.floor(size * (avail / widest) * 0.96)}px`
      })
    }
    fitTitles()
    document.fonts?.ready.then(fitTitles)
    ScrollTrigger.addEventListener('refreshInit', fitTitles)
    const ctx = gsap.context(() => {
      const panels = gsap.utils.toArray('.panel')
      const countUp = (panel) => {
        const el = panel.querySelector('.p-metric')
        if (!el || el.dataset.done) return
        el.dataset.done = '1'
        if (reduced) return
        const o = { v: 0 }
        gsap.to(o, {
          v: +el.dataset.n,
          duration: 1.6,
          ease: 'power3.out',
          onUpdate: () => (el.textContent = o.v.toFixed(+el.dataset.dec) + el.dataset.suffix),
        })
      }
      const enter = (panel, containerAnimation) => {
        if (reduced) return
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: panel,
            containerAnimation,
            start: containerAnimation ? 'left 75%' : 'top 80%',
            toggleActions: 'play none none reverse',
          },
        })
        tl.from(panel.querySelector('.p-card'), {
          rotateY: containerAnimation ? -28 : 0,
          rotateX: containerAnimation ? 0 : 18,
          y: containerAnimation ? 0 : 90,
          scale: 0.92,
          opacity: 0,
          transformPerspective: 1200,
          duration: 0.9,
          ease: 'expo.out',
        })
          .from(panel.querySelector('.p-title'), { yPercent: 110, duration: 0.8, ease: 'expo.out' }, 0.05)
          .from(panel.querySelectorAll('.p-in'), { y: 22, opacity: 0, stagger: 0.04, duration: 0.6, ease: 'power3.out' }, 0.08)
          .add(() => countUp(panel), 0.3)
      }
      const markActive = (panel, containerAnimation) =>
        ScrollTrigger.create({
          trigger: panel,
          containerAnimation,
          start: containerAnimation ? 'left center' : 'top center',
          end: containerAnimation ? 'right center' : 'bottom center',
          onEnter: () => reduced && countUp(panel),
        })
      // The "Now at" label follows whichever card is nearest the middle of the screen.
      let current = null
      let horizontal = false
      const setActive = (name) => {
        if (name === current) return
        current = name
        emit('line:active', name)
      }
      const pickActive = () => {
        const bnd = window.__lineBounds
        if (bnd) {
          const y = window.scrollY
          const h = window.innerHeight
          if (y < bnd.start - h * 0.5) return setActive(null)
          if (y > bnd.end + h * 0.5) return setActive('Next stop')
        }
        const mid = horizontal ? window.innerWidth / 2 : window.innerHeight / 2
        let best = null
        let bestD = Infinity
        for (const panel of panels) {
          const r = panel.getBoundingClientRect()
          const d = Math.abs((horizontal ? r.left + r.width / 2 : r.top + r.height / 2) - mid)
          if (d < bestD) {
            bestD = d
            best = panel
          }
        }
        if (best) setActive(best.dataset.name)
      }

      const mm = gsap.matchMedia()

      // Wide screens: the stations slide past sideways while the section stays pinned.
      mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
        horizontal = true
        const dist = () => track.current.scrollWidth - window.innerWidth
        const slide = gsap.to(track.current, {
          x: () => -dist(),
          ease: 'none',
          onUpdate: () => pickActive(),
          scrollTrigger: {
            trigger: root.current,
            pin: true,
            scrub: 1,
            start: 'top top',
            end: () => '+=' + dist(),
            invalidateOnRefresh: true,
            onRefresh: publish,
            onUpdate: (self) => {
              gsap.set(fill.current, { scaleX: self.progress })
              gsap.set(train.current, { left: `${self.progress * 100}%` })
              pickActive()
            },
          },
        })
        publish(slide.scrollTrigger)
        panels.forEach((panel) => {
          gsap.fromTo(
            panel.querySelector('.p-num'),
            { xPercent: 45 },
            {
              xPercent: -45,
              ease: 'none',
              scrollTrigger: { trigger: panel, containerAnimation: slide, start: 'left right', end: 'right left', scrub: true },
            }
          )
          enter(panel, slide)
          markActive(panel, slide)
        })
      })

      // Phones and reduced motion: a vertical list where each card swings into place.
      mm.add('(max-width: 899px), (prefers-reduced-motion: reduce)', () => {
        horizontal = false
        panels.forEach((panel) => {
          enter(panel, null)
          markActive(panel, null)
          if (!reduced) {
            gsap.fromTo(
              panel.querySelector('.p-num'),
              { yPercent: 30 },
              { yPercent: -30, ease: 'none', scrollTrigger: { trigger: panel, start: 'top bottom', end: 'bottom top', scrub: true } }
            )
          }
        })
        const vt = ScrollTrigger.create({
          trigger: track.current,
          start: 'top center',
          end: 'bottom center',
          onRefresh: publish,
          onUpdate: (self) => {
            gsap.set(fill.current, { scaleX: self.progress })
            gsap.set(train.current, { left: `${self.progress * 100}%` })
            pickActive()
          },
        })
        publish(vt)
      })

      // Above or below the route, the label says so, however you got there (even a jump).
      const onScroll = () => window.__lineBounds && pickActive()
      window.addEventListener('scroll', onScroll, { passive: true })
      removeScroll = () => window.removeEventListener('scroll', onScroll)

      // Leaving the route above or below resets the header.
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top center',
        endTrigger: track.current,
        end: 'bottom center',
        onEnter: () => pickActive(horizontal),
        onEnterBack: () => pickActive(horizontal),
        onLeaveBack: () => setActive(null),
        onLeave: () => setActive('Next stop'),
      })

      // Cards tilt toward the pointer.
      if (finePointer() && !reduced) {
        panels.forEach((panel) => {
          const card = panel.querySelector('.p-card')
          const glare = panel.querySelector('.p-glare')
          const rx = gsap.quickTo(card, 'rotateX', { duration: 0.6, ease: 'power3' })
          const ry = gsap.quickTo(card, 'rotateY', { duration: 0.6, ease: 'power3' })
          card.addEventListener('pointermove', (e) => {
            const r = card.getBoundingClientRect()
            const px = (e.clientX - r.left) / r.width
            const py = (e.clientY - r.top) / r.height
            gsap.set(card, { transformPerspective: 1200 })
            ry((px - 0.5) * 10)
            rx((0.5 - py) * 8)
            card.style.setProperty('--gx', `${px * 100}%`)
            card.style.setProperty('--gy', `${py * 100}%`)
            gsap.to(glare, { opacity: 1, duration: 0.3 })
          })
          card.addEventListener('pointerleave', () => {
            rx(0)
            ry(0)
            gsap.to(glare, { opacity: 0, duration: 0.5 })
          })
        })
      }
    }, root)
    return () => {
      removeScroll()
      ScrollTrigger.removeEventListener('refreshInit', fitTitles)
      ctx.revert()
    }
  }, [])

  return (
    <section id="route" ref={root} aria-label="The route, oldest stop first" className="relative md:h-screen md:overflow-hidden">
      {/* route rail with a moving train */}
      <div className="sticky top-0 z-20 border-b border-white/5 bg-night/[0.97] px-4 pb-4 pt-[4.75rem] backdrop-blur-md sm:px-8 md:absolute md:inset-x-0 md:top-0 md:border-0 md:bg-transparent md:pb-6 md:pt-24 md:backdrop-blur-none">
        <div className="flex items-end justify-between gap-4">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-ember">02 / The route</p>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-chalk-mute">{stops} stops so far</p>
        </div>
        <div className="relative mt-4 h-[3px] rounded bg-white/10">
          <div ref={fill} className="absolute inset-0 origin-left scale-x-0 rounded bg-ember" />
          <div ref={train} className="absolute top-1/2 h-4 w-9 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ember bg-night shadow-[0_0_18px_rgba(255,90,31,0.7)]" style={{ left: 0 }} />
        </div>
      </div>
      <div
        ref={track}
        className="flex flex-col gap-24 px-4 pb-24 pt-16 sm:px-8 md:h-full md:flex-row md:items-center md:gap-0 md:px-0 md:pb-0 md:pl-[10vw] md:pr-[12vw] md:pt-16"
      >
        {stations.map((s, i) => (
          <Panel key={s.id} s={s} i={i} />
        ))}
      </div>
    </section>
  )
}
