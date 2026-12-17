// shortcut: text wordmark stands in for [LOGO]; swap for the real logo file when the owner supplies one.
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={className} style={{ fontFamily: 'var(--font-display)', fontWeight: 700, letterSpacing: '0.02em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
      Best <span aria-hidden="true" style={{ fontWeight: 400 }}>\</span>
      <span className="visually-hidden"> </span> Batch
    </span>
  )
}
