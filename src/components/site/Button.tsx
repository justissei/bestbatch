import Link from 'next/link'
import s from './Button.module.css'

type Common = { variant?: 'solid' | 'ghost'; full?: boolean; className?: string; children: React.ReactNode }
type AsLink = Common & { href: string; external?: boolean }
type AsButton = Common & React.ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined }

export function Button(props: AsLink | AsButton) {
  const { variant = 'solid', full, className = '', children } = props
  const cls = `${s.btn} ${variant === 'ghost' ? s.ghost : ''} ${full ? s.full : ''} ${className}`
  if (props.href !== undefined) {
    return props.external ? (
      <a className={cls} href={props.href} target="_blank" rel="noopener noreferrer">{children}</a>
    ) : (
      <Link className={cls} href={props.href}>{children}</Link>
    )
  }
  const { variant: _v, full: _f, className: _c, children: _ch, ...rest } = props
  return <button className={cls} type="button" {...rest}>{children}</button>
}
