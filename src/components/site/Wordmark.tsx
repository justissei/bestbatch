import s from './Wordmark.module.css'

// shortcut: text wordmark stands in for [LOGO]; swap for the real logo file when the owner supplies one.
export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`${s.mark} ${className}`}>
      <span>Best<span aria-hidden="true" className={s.slash}>\</span></span>
      <span className="visually-hidden"> </span>
      <em className={s.batch}>Batch</em>
    </span>
  )
}
