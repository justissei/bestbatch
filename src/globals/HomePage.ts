import { revalidateGlobal } from '@/hooks/revalidate'
import type { GlobalConfig } from 'payload'
import { anyone, isAdmin } from '@/access'
import { requiredInDefaultLocale } from '@/fields/requiredInDefaultLocale'

export const HomePage: GlobalConfig = {
  slug: 'home-page',
  hooks: { afterChange: [revalidateGlobal] },
  label: 'Beranda',
  admin: { group: 'Konten' },
  access: { read: anyone, update: isAdmin },
  fields: [
    { name: 'heroIntro', type: 'textarea', localized: true },
    { name: 'heroImage', type: 'upload', relationTo: 'media' },
    { name: 'storyTitle', type: 'text', localized: true },
    { name: 'storyBody', type: 'textarea', localized: true },
    { name: 'quote', type: 'textarea', localized: true },
    { name: 'quoteBy', type: 'text', localized: true },
    {
      name: 'principles',
      type: 'array',
      fields: [
        { name: 'title', type: 'text', validate: requiredInDefaultLocale, localized: true },
        { name: 'body', type: 'textarea', localized: true },
      ],
    },
    {
      name: 'businessLines',
      type: 'array',
      admin: { description: 'Lini bisnis (cafés, roastery, pastry, central kitchen).' },
      fields: [
        { name: 'title', type: 'text', validate: requiredInDefaultLocale, localized: true },
        { name: 'body', type: 'textarea', localized: true },
        { name: 'link', type: 'text', admin: { description: 'Path tanpa bahasa, mis. /roastery' } },
        { name: 'image', type: 'upload', relationTo: 'media' },
      ],
    },
  ],
}
