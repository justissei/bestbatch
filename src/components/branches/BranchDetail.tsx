import type { Branch } from '@/payload-types'
import type { Dict, Locale } from '@/lib/i18n'
import { reservationMessage, waLink } from '@/lib/whatsapp'
import { Button } from '@/components/site/Button'
import { branchPhotos } from '@/lib/branchPhotos'
import type { Media } from '@/payload-types'
import { PhotoCarousel } from './PhotoCarousel'
import s from './BranchDetail.module.css'

export function BranchDetail({ branch, t, locale, heading = 'h2' }: { branch: Branch; t: Dict; locale: Locale; heading?: 'h1' | 'h2' }) {
  const H = heading
  return (
    <div className={s.wrap}>
      <div>
        <H>{branch.name}</H>
        {branch.note && <p style={{ marginTop: 16, maxWidth: '48ch' }}>{branch.note}</p>}
        <dl className={s.facts} style={{ marginTop: 32 }}>
          <div>
            <dt>{t.locations.address}</dt>
            <dd>{branch.address}</dd>
          </div>
          {!!branch.hours?.length && (
            <div>
              <dt>{t.locations.hours}</dt>
              <dd><ul className={s.hours}>{branch.hours.map((h) => <li key={h.id}><span>{h.label}</span><span>{h.time} WIB</span></li>)}</ul></dd>
            </div>
          )}
          {!!branch.facilities?.length && (
            <div>
              <dt>{t.locations.facilities}</dt>
              <dd><ul className={s.fac}>{branch.facilities.map((f) => <li key={f.id}>{f.label}</li>)}</ul></dd>
            </div>
          )}
        </dl>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 32 }}>
          <Button href={waLink(branch.whatsapp, reservationMessage(locale, branch.name))} external>{t.locations.reserve}</Button>
          {branch.mapsUrl && <Button href={branch.mapsUrl} external variant="ghost">{t.common.viewOnMaps}</Button>}
        </div>
      </div>
      <PhotoCarousel
        photos={branchPhotos<Media>(branch)}
        name={branch.name}
        t={{ photos: t.locations.photos, prev: t.locations.prevPhoto, next: t.locations.nextPhoto, placeholder: t.common.placeholderPhoto }}
      />
    </div>
  )
}
