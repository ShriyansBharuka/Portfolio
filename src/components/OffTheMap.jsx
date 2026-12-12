import { useEffect, useState } from 'react'
import { onBoard } from '../data/route'

// SHA-256 of the flag, so the answer itself isn't sitting in the JavaScript.
const FLAG_HASH = '60cccfc725d541cdfa43f2c1d0f070fdf32a98355ac9a03d15f13c6d8b1b67fd'

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text.trim()))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export default function OffTheMap() {
  const [value, setValue] = useState('')
  const [state, setState] = useState('idle') // idle | wrong | found

  useEffect(() => {
    console.log(
      '%cLooking for the unmarked station? It is closer than you think: view this page’s source.',
      'font: 600 13px IBM Plex Mono, monospace; color: #c2410c'
    )
  }, [])

  const check = async (e) => {
    e.preventDefault()
    if (!value.trim()) return
    setState((await sha256(value)) === FLAG_HASH ? 'found' : 'wrong')
  }

  return (
    <section id="off-the-map" className="mt-14 grid gap-5 md:grid-cols-[1.4fr_1fr]">
      <div className="rounded-2xl bg-ink p-6 text-paper sm:p-8">
        <p className="font-mono text-[12px] uppercase tracking-[0.1em] text-line-soft">Off the map</p>
        {state === 'found' ? (
          <>
            <h2 className="mt-3 text-2xl font-extrabold">Station Zero. You found it.</h2>
            <p className="mt-3 leading-relaxed text-[#d6d3cb]">
              [YOUR REWARD: e.g. a link to your favourite CTF write-up, or "Message me the flag on LinkedIn and I will add
              you to the list of people who found it."]
            </p>
          </>
        ) : (
          <>
            <h2 className="mt-3 text-2xl font-extrabold">There is an unmarked station on this line.</h2>
            <p className="mt-3 leading-relaxed text-[#d6d3cb]">
              I play CTFs ({onBoard.ctf}). This site hides a flag. Find it, enter it here, and the station appears.
            </p>
            <form onSubmit={check} className="mt-5 flex flex-col gap-3 sm:flex-row">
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
                className="min-h-[48px] flex-1 rounded-xl border-2 border-[#4a4d55] bg-[#0e0f12] px-4 font-mono text-paper placeholder:text-[#8a8f98] focus:border-line-soft"
              />
              <button type="submit" className="min-h-[48px] rounded-xl bg-line px-5 font-bold text-white hover:bg-[#a8380a]">
                Check ticket
              </button>
            </form>
            <p className="mt-3 min-h-[1.5em] font-mono text-[13px] text-line-soft" aria-live="polite">
              {state === 'wrong' ? 'Not this one. Keep looking.' : ''}
            </p>
          </>
        )}
      </div>

      <div className="rounded-2xl border border-rule bg-card p-6 sm:p-8">
        <p className="font-mono text-[12px] uppercase tracking-[0.1em] text-ink-muted">Also on board</p>
        <ul className="mt-3 space-y-1 font-medium">
          {onBoard.committees.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
        <p className="mt-4 leading-relaxed text-ink-soft">{onBoard.offClock}</p>
      </div>
    </section>
  )
}
