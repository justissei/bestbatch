import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'
import type { CollectionConfig } from 'payload'
import { isAdmin, isAdminOrStaff, publishedOrStaff } from '@/access'
import { bilingual } from '@/fields/bilingual'

export const Articles: CollectionConfig = {
  slug: 'articles',
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  labels: { singular: 'Article', plural: 'Journal' },
  admin: { useAsTitle: 'title', group: 'Content', defaultColumns: ['title', 'publishedAt', '_status'] },
  versions: { drafts: true },
  access: { read: publishedOrStaff, create: isAdminOrStaff, update: isAdminOrStaff, delete: isAdmin },
  defaultSort: '-publishedAt',
  fields: [
    { name: 'title', type: 'text', required: true, admin: { description: 'Same title on both language sites.' } },
    { name: 'slug', type: 'text', required: true, unique: true, index: true, admin: { description: 'The web address: /journal/<slug>. Lowercase words with dashes.' } },
    ...bilingual({ name: 'excerpt', label: 'Excerpt', type: 'textarea' }),
    { name: 'cover', type: 'upload', relationTo: 'media' },
    ...bilingual({ name: 'body', label: 'Body', type: 'richText' }),
    { name: 'publishedAt', type: 'date', admin: { position: 'sidebar' } },
  ],
}
