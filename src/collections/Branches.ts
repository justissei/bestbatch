import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'
import type { CollectionConfig } from 'payload'
import { anyone, isAdmin } from '@/access'
import { requiredInDefaultLocale } from '@/fields/requiredInDefaultLocale'

export const Branches: CollectionConfig = {
  slug: 'branches',
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  admin: { useAsTitle: 'name', group: 'Konten', defaultColumns: ['name', 'whatsapp', 'active'] },
  access: { read: anyone, create: isAdmin, update: isAdmin, delete: isAdmin },
  defaultSort: 'order',
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'slug', type: 'text', required: true, unique: true, index: true },
    { name: 'order', type: 'number', defaultValue: 0 },
    { name: 'address', type: 'textarea', validate: requiredInDefaultLocale, localized: true },
    { name: 'postalCode', type: 'text' },
    { name: 'mapsUrl', type: 'text', admin: { description: 'Link Google Maps untuk tombol "Buka di Google Maps".' } },
    { name: 'mapsEmbedUrl', type: 'text', admin: { description: 'URL embed (Bagikan → Sematkan peta → ambil src).' } },
    { name: 'whatsapp', type: 'text', required: true, admin: { description: 'Format 62812xxxx' } },
    {
      name: 'hours',
      type: 'array',
      fields: [
        { name: 'label', type: 'text', validate: requiredInDefaultLocale, localized: true },
        { name: 'time', type: 'text', required: true },
      ],
    },
    { name: 'facilities', type: 'array', fields: [{ name: 'label', type: 'text', validate: requiredInDefaultLocale, localized: true }] },
    { name: 'note', type: 'textarea', localized: true },
    { name: 'image', type: 'upload', relationTo: 'media' },
    { name: 'active', type: 'checkbox', defaultValue: true },
  ],
}
