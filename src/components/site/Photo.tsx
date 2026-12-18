import Image from 'next/image'
import type { Media } from '@/payload-types'
import { Stamp } from './Stamp'
import s from './Photo.module.css'

type Props = {
  media?: number | Media | null
  alt?: string | null
  ratio?: string
  sizes: string
  priority?: boolean
  placeholderLabel: string
  className?: string
}

/** Real photo when the CMS has one; otherwise an honest, labelled placeholder (R-23). */
export function Photo({ media, alt, ratio = '4 / 3', sizes, priority, placeholderLabel, className = '' }: Props) {
  const m = media && typeof media === 'object' ? media : null
  // Payload returns absolute URLs (serverURL); next/image only allows our own /api/media/file/** as a relative path.
  const src = m?.url?.replace(/^https?:\/\/[^/]+(?=\/api\/media\/file\/)/, '')
  return (
    <div className={`${s.frame} ${className}`} style={{ aspectRatio: ratio }}>
      {src ? (
        <Image src={src} alt={m?.alt || alt || ""} fill sizes={sizes} priority={priority} fetchPriority={priority ? 'high' : undefined} />
      ) : (
        <div className={s.placeholder} role="img" aria-label={`${alt ?? ""}. ${placeholderLabel}`}>
          {placeholderLabel && <Stamp tone="ghost">{placeholderLabel}</Stamp>}
        </div>
      )}
    </div>
  )
}
