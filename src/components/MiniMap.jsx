import { stations } from '../data/route'

const ring = {
  origin: 'border-origin',
  main: 'border-ink',
  branch: 'border-branch',
  next: 'border-line',
}

export default function MiniMap() {
  return (
    <nav aria-label="Route map, jump to a stop" className="no-scrollbar -mx-5 mt-12 overflow-x-auto px-5 pb-3 sm:-mx-6 sm:px-6">
      <div className="relative" style={{ minWidth: `${stations.length * 84}px` }}>
        {/* the line itself */}
        <div className="absolute left-[42px] right-[42px] top-[46px] h-2 rounded bg-line" aria-hidden="true" />
        {/* the train that rides it once */}
        <div className="pointer-events-none absolute left-[42px] right-[42px] top-[38px] h-6" aria-hidden="true">
          <div className="train-ride absolute top-0 h-6 w-10 -translate-x-1/2 rounded-full border-2 border-ink bg-paper">
            <div className="absolute left-1.5 top-1.5 h-2 w-2 rounded-full bg-ink" />
            <div className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-ink" />
          </div>
        </div>

        <ol className="relative flex">
          {stations.map((s) => (
            <li key={s.id} className="relative h-[118px] w-[84px] flex-none">
              <a href={`#${s.id}`} className="group absolute inset-0 block text-center">
                {s.kind === 'branch' && (
                  <span className="absolute left-1/2 top-[26px] h-5 w-1.5 -translate-x-1/2 rounded bg-branch" aria-hidden="true" />
                )}
                <span
                  className={`absolute left-1/2 h-6 w-6 -translate-x-1/2 rounded-full border-[5px] transition-transform group-hover:scale-125 ${
                    ring[s.kind]
                  } ${s.kind === 'next' ? 'bg-ink' : 'bg-paper'} ${s.kind === 'branch' ? 'top-[4px]' : 'top-[38px]'}`}
                  aria-hidden="true"
                />
                <span className="absolute left-0 right-0 top-[72px] px-1 text-[11px] font-bold leading-tight text-ink group-hover:underline">
                  {s.name.replace(' business system', '')}
                </span>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  )
}
