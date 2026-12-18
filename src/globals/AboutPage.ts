import { revalidateGlobal } from '@/hooks/revalidate'
import type { GlobalConfig } from 'payload'
import { anyone, isAdmin } from '@/access'
import { bilingual } from '@/fields/bilingual'

export const AboutPage: GlobalConfig = {
  slug: 'about-page',
  hooks: { afterChange: [revalidateGlobal] },
  label: 'About page',
  admin: { group: 'Content' },
  access: { read: anyone, update: isAdmin },
  fields: [
    ...bilingual({ name: 'intro', label: 'Intro', type: 'textarea' }),
    {
      name: 'chapters',
      type: 'array',
      fields: [
        ...bilingual({ name: 'label', label: 'Label', type: 'text' }),
        ...bilingual({ name: 'title', label: 'Title', type: 'text', required: true }),
        ...bilingual({ name: 'body', label: 'Body', type: 'textarea' }),
        { name: 'image', type: 'upload', relationTo: 'media' },
      ],
    },
    {
      name: 'facts',
      type: 'array',
      admin: { description: 'Shown on About and Business. Only real numbers you can back up. The number counts up on screen, e.g. "12 kg", "24h", "5+".' },
      fields: [
        { name: 'value', type: 'text', required: true },
        ...bilingual({ name: 'label', label: 'Label', type: 'text', required: true }),
      ],
    },
  ],
}
