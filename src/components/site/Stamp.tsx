import s from './Stamp.module.css'

type Props = { children: React.ReactNode; tone?: 'ink' | 'ghost' | 'solid'; className?: string }

/** Batch stamp: only for logged data (lot, roast date, status, hours). See DESIGN.md. */
export function Stamp({ children, tone = 'ink', className = '' }: Props) {
  const toneClass = tone === 'ink' ? '' : s[tone]
  return <span className={`${s.stamp} ${toneClass} ${className}`}>{children}</span>
}
