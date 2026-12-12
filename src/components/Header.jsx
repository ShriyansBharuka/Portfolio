export default function Header({ active }) {
  return (
    <header className="sticky top-0 z-40 border-b-2 border-ink bg-paper/95 backdrop-blur supports-[backdrop-filter]:bg-paper/80">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-5 py-3 sm:px-6">
        <a href="#top" className="flex min-h-[44px] items-center gap-3" aria-label="Back to the top">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-line text-sm font-extrabold text-white">SB</span>
          <span className="hidden font-mono text-[13px] text-ink-muted sm:inline">Line SB</span>
        </a>

        <div
          className="min-w-0 flex-1 truncate text-center font-mono text-[12px] text-ink-muted sm:text-[13px]"
          aria-live="polite"
        >
          {active ? (
            <>
              <span className="text-ink-muted">Now at </span>
              <span className="font-medium text-ink">{active}</span>
            </>
          ) : (
            <span className="text-ink-muted">Aurangabad → wherever this goes</span>
          )}
        </div>

        <nav className="flex items-center gap-1">
          <a href="#contact" className="hidden min-h-[44px] items-center px-3 text-sm font-medium sm:flex">
            Contact
          </a>
          <a
            href="https://github.com/ShriyansBharuka"
            className="flex min-h-[44px] items-center rounded-full border-2 border-ink px-4 text-sm font-bold"
          >
            GitHub
          </a>
        </nav>
      </div>
    </header>
  )
}
