import { revalidateGlobal } from '@/hooks/revalidate'
import type { GlobalConfig } from 'payload'
import { anyone, isAdmin } from '@/access'
import { requiredInDefaultLocale } from '@/fields/requiredInDefaultLocale'

export const AboutPage: GlobalConfig = {
  slug: 'about-page',
  hooks: { afterChange: [revalidateGlobal] },
  label: 'Tentang',
  admin: { group: 'Konten' },
  access: { read: anyone, update: isAdmin },
  fields: [
    { name: 'intro', type: 'textarea', localized: true },
    {
      name: 'chapters',
      type: 'array',
      fields: [
        { name: 'label', type: 'text', localized: true },
        { name: 'title', type: 'text', validate: requiredInDefaultLocale, localized: true },
        { name: 'body', type: 'textarea', localized: true },
        { name: 'image', type: 'upload', relationTo: 'media' },
      ],
    },
    {
      name: 'facts',
      type: 'array',
      admin: { description: 'Hanya angka yang benar dan bisa dipertanggungjawabkan.' },
      fields: [
        { name: 'value', type: 'text', required: true },
        { name: 'label', type: 'text', validate: requiredInDefaultLocale, localized: true },
      ],
    },
  ],
}
