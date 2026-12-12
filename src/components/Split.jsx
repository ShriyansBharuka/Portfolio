// Splits text into masked letters or words so GSAP can animate each one.
// Screen readers get the plain text through aria-label.
export function Chars({ text, className = '', charClass = '' }) {
  return (
    <span className={className} aria-label={text} role="text">
      {text.split(' ').map((word, wi, arr) => (
        <span key={wi} className="inline-block whitespace-nowrap" aria-hidden="true">
          {[...word].map((c, ci) => (
            <span key={ci} className="mask">
              <span className={`char ${charClass}`}>{c}</span>
            </span>
          ))}
          {wi < arr.length - 1 && <span className="inline-block">&nbsp;</span>}
        </span>
      ))}
    </span>
  )
}

export function Words({ text, className = '', wordClass = '', masked = false }) {
  const words = text.split(' ')
  return (
    <span className={className} aria-label={text} role="text">
      {words.map((w, i) => (
        <span key={i} aria-hidden="true">
          {masked ? (
            <span className="mask">
              <span className={`word ${wordClass}`}>{w}</span>
            </span>
          ) : (
            <span className={`word ${wordClass}`}>{w}</span>
          )}
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </span>
  )
}
