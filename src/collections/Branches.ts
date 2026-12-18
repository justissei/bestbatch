import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'
import type { CollectionConfig } from 'payload'
import { anyone, isAdmin } from '@/access'
import { bilingual } from '@/fields/bilingual'

export const Branches: CollectionConfig = {
  slug: 'branches',
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  admin: { useAsTitle: 'name', group: 'Content', defaultColumns: ['name', 'whatsapp', 'active'] },
  access: { read: anyone, create: isAdmin, update: isAdmin, delete: isAdmin },
  defaultSort: 'order',
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'slug', type: 'text', required: true, unique: true, index: true, admin: { description: 'The web address: /locations/<slug>.' } },
    { name: 'order', type: 'number', defaultValue: 0, admin: { description: 'Lower numbers show first.' } },
    { name: 'address', type: 'textarea', required: true },
    { name: 'postalCode', type: 'text' },
    { name: 'mapsUrl', type: 'text', admin: { description: 'Google Maps link for the "Open in Google Maps" button.' } },
    // Unused since the branch page shows a photo carousel; hidden, column kept so no data is dropped.
    { name: 'mapsEmbedUrl', type: 'text', admin: { hidden: true } },
    { name: 'whatsapp', type: 'text', required: true, admin: { description: 'Format: 62812xxxx' } },
    {
      name: 'hours',
      type: 'array',
      fields: [
        ...bilingual({ name: 'label', label: 'Days', type: 'text', required: true }),
        { name: 'time', type: 'text', required: true },
      ],
    },
    { name: 'facilities', type: 'array', fields: bilingual({ name: 'label', label: 'Facility', type: 'text', required: true }) },
    ...bilingual({ name: 'note', label: 'Note', type: 'textarea' }),
    { name: 'image', type: 'upload', relationTo: 'media', admin: { description: 'Cover photo for lists. Also shown on the branch page when Photos is empty.' } },
    { name: 'photos', type: 'upload', relationTo: 'media', hasMany: true, admin: { description: 'Branch page carousel, in this order. Drag to reorder.' } },
    { name: 'active', type: 'checkbox', defaultValue: true },
  ],
}
