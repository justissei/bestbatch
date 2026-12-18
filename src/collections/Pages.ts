import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'
import type { CollectionConfig } from 'payload'
import { anyone, isAdmin } from '@/access'
import { requiredInDefaultLocale } from '@/fields/requiredInDefaultLocale'

export const Pages: CollectionConfig = {
  slug: 'pages',
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  labels: { singular: 'Halaman kebijakan', plural: 'Halaman kebijakan' },
  admin: { useAsTitle: 'title', group: 'Konten' },
  access: { read: anyone, create: isAdmin, update: isAdmin, delete: isAdmin },
  fields: [
    { name: 'title', type: 'text', validate: requiredInDefaultLocale, localized: true },
    {
      name: 'slug',
      type: 'select',
      required: true,
      unique: true,
      options: [
        { label: 'Syarat & Ketentuan', value: 'terms' },
        { label: 'Pengembalian Dana', value: 'refund' },
        { label: 'Privasi', value: 'privacy' },
      ],
    },
    { name: 'body', type: 'richText', localized: true },
  ],
}
