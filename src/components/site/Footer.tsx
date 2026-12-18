import Link from 'next/link'
import type { Dict, Locale } from '@/lib/i18n'
import { localizedPath } from '@/lib/i18n'
import { Wordmark } from './Wordmark'
import { mainNav, secondaryNav } from './nav'
import s from './Footer.module.css'

export type FooterBranch = { name: string; slug: string; address?: string | null }
export type FooterContact = { email?: string | null; phone?: string | null; instagram?: string | null }

type Props = { locale: Locale; t: Dict; branches: FooterBranch[]; contact: FooterContact }

export function Footer({ locale, t, branches, contact }: Props) {
  const p = (path: string) => localizedPath(locale, path)
  return (
    <footer className={s.footer}>
      <div className={`container ${s.top}`}>
        <div>
          <Wordmark className={s.brand} />
          <p className={s.blurb}>{t.footer.blurb}</p>
        </div>
        <div className={s.col}>
          <h2>{t.footer.branches}</h2>
          <ul>
            {branches.map((b) => (
              <li key={b.slug}><Link href={p(`/locations/${b.slug}`)}>{b.name}</Link></li>
            ))}
          </ul>
        </div>
        <div className={s.col}>
          <h2>{t.footer.company}</h2>
          <ul>
            {[...mainNav, ...secondaryNav].map((n) => (
              <li key={n.key}><Link href={p(n.path)}>{t.nav[n.key]}</Link></li>
            ))}
          </ul>
        </div>
        <div className={s.col}>
          <h2>{t.nav.contact}</h2>
          <ul>
            {contact.email && <li><a href={`mailto:${contact.email}`}>{contact.email}</a></li>}
            {contact.phone && <li><a href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`}>{contact.phone}</a></li>}
            {contact.instagram && <li><a href={contact.instagram} target="_blank" rel="noopener noreferrer">Instagram</a></li>}
          </ul>
          <h2 style={{ marginTop: 24 }}>{t.footer.policies}</h2>
          <ul>
            <li><Link href={p('/terms')}>{t.footer.terms}</Link></li>
            <li><Link href={p('/refund')}>{t.footer.refund}</Link></li>
            <li><Link href={p('/privacy')}>{t.footer.privacy}</Link></li>
          </ul>
        </div>
      </div>
      <div className={`container ${s.bottom}`}>
        <span>© {new Date().getFullYear()} Best Batch. {t.footer.rights}</span>
        <span>{t.meta.tagline}</span>
      </div>
    </footer>
  )
}
