import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { onBoard } from '../data/route'
import { gsap, ScrollTrigger, emit, reducedMotion } from '../lib/motion'

// SHA-256 of the flag, so the answer itself isn't sitting in the JavaScript.
const FLAG_HASH = '60cccfc725d541cdfa43f2c1d0f070fdf32a98355ac9a03d15f13c6d8b1b67fd'

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text.trim()))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export default function OffTheMap() {
  const root = useRef(null)
  const form = useRef(null)
  const [value, setValue] = useState('')
  const [state, setState] = useState('idle') // idle | wrong | found

  useEffect(() => {
    console.log(
      '%cLooking for the unmarked station? It is closer than you think: view this page’s source.',
      'font: 600 13px IBM Plex Mono, monospace; color: #ff5a1f'
    )
  }, [])

  useLayoutEffect(() => {
    if (reducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.from('.otm-card', {
        clipPath: 'inset(45% 45% 45% 45% round 28px)',
        duration: 1.4,
        ease: 'expo.inOut',
        scrollTrigger: { trigger: root.current, start: 'top 75%' },
      })
    }, root)
    return () => ctx.revert()
  }, [])

  // The card changes height when the flag is found, so re-measure everything below it.
  useEffect(() => {
    if (state === 'found') requestAnimationFrame(() => ScrollTrigger.refresh())
  }, [state])

  const check = async (e) => {
    e.preventDefault()
    if (!value.trim()) return
    if ((await sha256(value)) === FLAG_HASH) {
      setState('found')
      emit('line:station-zero')
    } else {
      setState('wrong')
      if (!reducedMotion()) gsap.fromTo(form.current, { x: -12 }, { x: 0, duration: 0.6, ease: 'elastic.out(1, 0.25)' })
    }
  }

  return (
    <section id="off-the-map" ref={root} className="relative grid gap-5 px-4 py-[12vh] sm:px-8 md:grid-cols-[1.5fr_1fr]">
      <div className="otm-card relative overflow-hidden rounded-[28px] [container-type:inline-size] border border-white/10 bg-night-2/80 p-6 backdrop-blur-xl sm:p-10">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-branch/20 blur-3xl" />
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-branch">04 / Off the map</p>
        {state === 'found' ? (
          <>
            <h2 className="mt-4 font-display text-[clamp(1.5rem,9.4cqi,3.75rem)] font-extrabold uppercase leading-none text-[#ffd166]">
              Station Zero.
              <br />
              You found it.
            </h2>
            <p className="mt-5 leading-relaxed text-chalk-dim">
              Look at the line behind this page: your station just lit up.{' '}
              [YOUR REWARD: e.g. a link to your favourite CTF write-up, or "Message me the flag on LinkedIn and I will add
              you to the list of people who found it."]
            </p>
          </>
        ) : (
          <>
            <h2
              className="glitch mt-4 font-display text-[clamp(1.5rem,9.4cqi,3.75rem)] font-extrabold uppercase leading-none"
              data-text="There is an unmarked station."
            >
              There is an unmarked station.
            </h2>
            <p className="mt-5 max-w-[52ch] leading-relaxed text-chalk-dim">
              I play CTFs ({onBoard.ctf}). This site hides a flag. Find it, enter it here, and the station lights up.
            </p>
            <form ref={form} onSubmit={check} className="mt-7 flex flex-col gap-3 sm:flex-row">
              <label htmlFor="flag" className="sr-only">
                Flag
              </label>
              <input
                id="flag"
                value={value}
                onChange={(e) => {
                  setValue(e.target.value)
                  setState('idle')
                }}
                placeholder="flag{...}"
                autoComplete="off"
                spellCheck="false"
                className="min-h-[50px] flex-1 rounded-full border border-white/15 bg-night px-5 font-mono text-sm text-chalk placeholder:text-chalk-mute focus:border-branch focus:outline-none"
              />
              <button
                type="submit"
                data-magnetic
                className="min-h-[50px] rounded-full bg-branch px-6 font-semibold text-night transition-colors hover:bg-chalk"
              >
                Check ticket
              </button>
            </form>
            <p className="mt-3 min-h-[1.5em] font-mono text-xs text-chalk-mute" aria-live="polite">
              {state === 'wrong' ? 'Not this one. The source is a good place to start.' : ''}
            </p>
          </>
        )}
      </div>
      <div className="otm-card relative overflow-hidden rounded-[28px] [container-type:inline-size] border border-white/10 bg-night-2/80 p-6 backdrop-blur-xl sm:p-10">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-chalk-mute">Also on board</p>
        <ul className="mt-5 space-y-2 font-display text-2xl font-bold">
          {onBoard.committees.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
        <p className="mt-6 leading-relaxed text-chalk-dim">{onBoard.offClock}</p>
      </div>
    </section>
  )
}
