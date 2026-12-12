const dotClass = {
  origin: 'origin-dot border-origin',
  main: 'main-dot border-ink',
  branch: 'branch-dot border-branch',
  next: 'main-dot border-line',
}

export default function Station({ s }) {
  const isBranch = s.kind === 'branch'
  return (
    <li id={s.id} data-name={s.name} className="station relative flex scroll-mt-24 items-start gap-4 sm:gap-6">
      <div className="relative flex w-[50px] flex-none justify-center pt-5" aria-hidden="true">
        {isBranch ? (
          <>
            <span className="absolute left-[25px] top-[30px] h-1.5 w-9 bg-branch" />
            <span className={`station-dot relative ml-[52px] h-6 w-6 rounded-full border-[5px] bg-card ${dotClass.branch}`} />
          </>
        ) : (
          <span className={`station-dot relative h-[34px] w-[34px] rounded-full border-[7px] bg-card ${dotClass[s.kind]}`} />
        )}
      </div>

      <article
        className={`min-w-0 flex-1 rounded-2xl border bg-card p-5 sm:p-6 ${
          isBranch ? 'ml-3 border-branch/40' : 'border-rule'
        } ${s.kind === 'next' ? 'border-2 border-dashed border-line' : ''}`}
      >
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 className="text-[22px] font-extrabold tracking-[-0.01em] sm:text-2xl">{s.name}</h2>
          <span className={`font-mono text-[12px] ${isBranch ? 'text-branch' : 'text-ink-muted'}`}>{s.when}</span>
        </div>
        <p className="mt-1 font-medium text-ink">{s.tagline}</p>
        <p className="mt-2 leading-relaxed text-ink-soft">{s.body}</p>

        {s.metric && (
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold tracking-tight text-line">{s.metric.value}</span>
            <span className="font-mono text-[12px] text-ink-muted">{s.metric.label}</span>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">Interchange</span>
          {s.stack.map((t) => (
            <span key={t} className="rounded-full border-[1.5px] border-ink px-2.5 py-0.5 font-mono text-[12px]">
              {t}
            </span>
          ))}
        </div>

        {s.links?.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2 border-t border-rule pt-4">
            {s.links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center rounded-full bg-ink px-4 text-sm font-bold text-paper hover:bg-line"
              >
                {l.label}
                <span className="sr-only"> for {s.name} (opens in a new tab)</span>
              </a>
            ))}
          </div>
        )}
      </article>
    </li>
  )
}
