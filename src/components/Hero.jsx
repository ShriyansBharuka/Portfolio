import MiniMap from './MiniMap'

export default function Hero() {
  return (
    <section id="top" className="pb-10 pt-14 sm:pt-20">
      <p className="mb-4 font-mono text-[12px] uppercase tracking-[0.08em] text-ink-muted sm:text-[13px]">
        Now at: VJTI Mumbai · B.Tech IT · Second year
      </p>
      <h1 className="text-[clamp(52px,11vw,112px)] font-extrabold leading-[0.92] tracking-[-0.035em]">
        Shriyans
        <br />
        Bharuka
      </h1>
      <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft sm:text-xl">
        I build things and then keep them running. This page is my route so far: every stop is something I shipped,
        broke, fixed or learned from. Ride along.
      </p>
      <MiniMap />
    </section>
  )
}
