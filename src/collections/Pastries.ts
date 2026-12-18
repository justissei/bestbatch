import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'
import type { CollectionConfig } from 'payload'
import { anyone, isAdmin } from '@/access'
import { requiredInDefaultLocale } from '@/fields/requiredInDefaultLocale'

export const Pastries: CollectionConfig = {
  slug: 'pastries',
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  admin: { useAsTitle: 'name', group: 'Konten', defaultColumns: ['name', 'featured', 'seasonal'] },
  access: { read: anyone, create: isAdmin, update: isAdmin, delete: isAdmin },
  defaultSort: 'order',
  fields: [
    { name: 'name', type: 'text', validate: requiredInDefaultLocale, localized: true },
    { name: 'slug', type: 'text', required: true, unique: true, index: true },
    { name: 'description', type: 'textarea', localized: true },
    { name: 'image', type: 'upload', relationTo: 'media' },
    { name: 'featured', type: 'checkbox', defaultValue: false },
    { name: 'seasonal', type: 'checkbox', defaultValue: false },
    { name: 'indicativePrice', type: 'number', min: 0, admin: { description: 'Opsional. Harga perkiraan per pcs.' } },
    { name: 'order', type: 'number', defaultValue: 0 },
  ],
}
