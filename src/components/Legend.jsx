export default function Legend() {
  const items = [
    ['bg-line', 'Main line: things I built and still run'],
    ['bg-branch', 'Blue line: built in a weekend at a hackathon'],
    ['bg-origin', 'Grey: where I come from'],
  ]
  return (
    <section aria-label="How to read the map" className="flex flex-wrap gap-x-7 gap-y-3 border-y border-rule py-5 text-sm">
      {items.map(([c, t]) => (
        <div key={t} className="flex items-center gap-2.5">
          <span className={`h-2 w-7 rounded ${c}`} aria-hidden="true" />
          {t}
        </div>
      ))}
    </section>
  )
}
