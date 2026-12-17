import type { Metadata } from 'next'
import Link from 'next/link'
import { pageContext } from '@/lib/page'
import { pageMetadata } from '@/lib/seo'
import { localizedPath } from '@/lib/i18n'
import { getBranches, getSite } from '@/lib/content'
import { reservationMessage, waLink } from '@/lib/whatsapp'
import { InquiryForm } from '@/components/forms/InquiryForm'
import p from '@/components/site/page.module.css'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { t, locale } = await pageContext(params)
  return pageMetadata({ locale, path: '/contact', title: t.contact.title, description: t.contact.lead })
}

export default async function ContactPage({ params }: Props) {
  const { locale, t } = await pageContext(params)
  const [site, branches] = await Promise.all([getSite(locale), getBranches(locale)])
  const c = site.contact
  return (
    <>
      <header className={p.head}>
        <div className="container"><h1>{t.contact.title}</h1><p className={p.lead}>{t.contact.lead}</p></div>
      </header>
      <section className={p.section}>
        <div className={`container ${p.log}`}>
          <h2 className={p.logLabel}>{t.contact.central}</h2>
          <ul className={p.rows}>
            {c?.whatsapp && <li className={p.row}><strong>WhatsApp</strong><a className="text-link" href={waLink(c.whatsapp, '')} target="_blank" rel="noopener noreferrer">{t.common.whatsapp}</a></li>}
            {c?.email && <li className={p.row}><strong>Email</strong><a className="text-link" href={`mailto:${c.email}`}>{c.email}</a></li>}
            {c?.phone && <li className={p.row}><strong>{t.checkout.phone}</strong><a className="text-link" href={`tel:${c.phone.replace(/[^\d+]/g, '')}`}>{c.phone}</a></li>}
            {c?.instagram && <li className={p.row}><strong>Instagram</strong><a className="text-link" href={c.instagram} target="_blank" rel="noopener noreferrer">Instagram</a></li>}
          </ul>
        </div>
        <div className={`container ${p.log}`} style={{ marginTop: 64 }}>
          <h2 className={p.logLabel}>{t.contact.branches}</h2>
          <ul className={p.rows}>
            {branches.map((b) => (
              <li key={b.id} className={p.row}>
                <Link className="text-link" href={localizedPath(locale, `/locations/${b.slug}`)}><strong>{b.name}</strong></Link>
                <span>{b.address}</span>
                <a className="text-link" href={waLink(b.whatsapp, reservationMessage(locale, b.name))} target="_blank" rel="noopener noreferrer">{t.common.whatsapp}</a>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className={`${p.section} ${p.paper}`}>
        <div className="container">
          <h2 style={{ marginBottom: 32 }}>{t.contact.formTitle}</h2>
          <InquiryForm t={t} fixedType="contact" />
        </div>
      </section>
    </>
  )
}
