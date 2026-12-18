import { revalidateGlobal } from '@/hooks/revalidate'
import type { GlobalConfig } from 'payload'
import { anyone, isAdmin } from '@/access'
import { bilingual } from '@/fields/bilingual'

export const HomePage: GlobalConfig = {
  slug: 'home-page',
  hooks: { afterChange: [revalidateGlobal] },
  label: 'Home page',
  admin: { group: 'Content' },
  access: { read: anyone, update: isAdmin },
  fields: [
    ...bilingual({ name: 'heroIntro', label: 'Hero intro', type: 'textarea' }),
    { name: 'heroImage', type: 'upload', relationTo: 'media' },
    ...bilingual({ name: 'storyTitle', label: 'Story title', type: 'text' }),
    ...bilingual({ name: 'storyBody', label: 'Story body', type: 'textarea' }),
    ...bilingual({ name: 'quote', label: 'Quote', type: 'textarea' }),
    { name: 'quoteBy', type: 'text', admin: { description: 'Who said it.' } },
    {
      name: 'principles',
      type: 'array',
      fields: [
        ...bilingual({ name: 'title', label: 'Title', type: 'text', required: true }),
        ...bilingual({ name: 'body', label: 'Body', type: 'textarea' }),
      ],
    },
    {
      name: 'businessLines',
      type: 'array',
      admin: { description: 'Business lines (cafés, roastery, pastry, central kitchen).' },
      fields: [
        ...bilingual({ name: 'title', label: 'Title', type: 'text', required: true }),
        ...bilingual({ name: 'body', label: 'Body', type: 'textarea' }),
        { name: 'link', type: 'text', admin: { description: 'Path without the language, e.g. /roastery' } },
        { name: 'image', type: 'upload', relationTo: 'media' },
      ],
    },
  ],
}
