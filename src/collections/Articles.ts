import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'
import type { CollectionConfig } from 'payload'
import { isAdmin, isAdminOrStaff, publishedOrStaff } from '@/access'
import { requiredInDefaultLocale } from '@/fields/requiredInDefaultLocale'

export const Articles: CollectionConfig = {
  slug: 'articles',
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  labels: { singular: 'Artikel', plural: 'Jurnal' },
  admin: { useAsTitle: 'title', group: 'Konten', defaultColumns: ['title', 'publishedAt', '_status'] },
  versions: { drafts: true },
  access: { read: publishedOrStaff, create: isAdminOrStaff, update: isAdminOrStaff, delete: isAdmin },
  defaultSort: '-publishedAt',
  fields: [
    { name: 'title', type: 'text', validate: requiredInDefaultLocale, localized: true },
    { name: 'slug', type: 'text', required: true, unique: true, index: true },
    { name: 'excerpt', type: 'textarea', localized: true },
    { name: 'cover', type: 'upload', relationTo: 'media' },
    { name: 'body', type: 'richText', localized: true },
    { name: 'publishedAt', type: 'date', admin: { position: 'sidebar' } },
  ],
}
