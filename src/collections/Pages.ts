import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'
import type { CollectionConfig } from 'payload'
import { anyone, isAdmin } from '@/access'
import { bilingual } from '@/fields/bilingual'

export const Pages: CollectionConfig = {
  slug: 'pages',
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  labels: { singular: 'Policy page', plural: 'Policy pages' },
  admin: { useAsTitle: 'title', group: 'Content' },
  access: { read: anyone, create: isAdmin, update: isAdmin, delete: isAdmin },
  fields: [
    ...bilingual({ name: 'title', label: 'Title', type: 'text', required: true }),
    {
      name: 'slug',
      type: 'select',
      required: true,
      unique: true,
      options: [
        { label: 'Terms & conditions', value: 'terms' },
        { label: 'Refunds', value: 'refund' },
        { label: 'Privacy', value: 'privacy' },
      ],
    },
    ...bilingual({ name: 'body', label: 'Body', type: 'richText' }),
  ],
}
