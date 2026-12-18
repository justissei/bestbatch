import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'
import type { CollectionConfig } from 'payload'
import { anyone, isAdmin } from '@/access'
import { bilingual } from '@/fields/bilingual'

export const Pastries: CollectionConfig = {
  slug: 'pastries',
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  admin: { useAsTitle: 'name', group: 'Content', defaultColumns: ['name', 'featured', 'seasonal'] },
  access: { read: anyone, create: isAdmin, update: isAdmin, delete: isAdmin },
  defaultSort: 'order',
  fields: [
    { name: 'name', type: 'text', required: true, admin: { description: 'Same name on both language sites.' } },
    { name: 'slug', type: 'text', required: true, unique: true, index: true, admin: { description: 'Short id, lowercase words with dashes.' } },
    {
      name: 'category',
      type: 'select',
      required: true,
      defaultValue: 'pastry',
      options: [
        { label: 'Pastry', value: 'pastry' },
        { label: 'Cake & Chiffon', value: 'cake' },
        { label: 'Cookies & Baked Goods', value: 'baked' },
      ],
      admin: { description: 'Which section of the Pastry page it sits in.' },
    },
    ...bilingual({ name: 'description', label: 'Description', type: 'textarea' }),
    { name: 'image', type: 'upload', relationTo: 'media' },
    { name: 'featured', type: 'checkbox', defaultValue: false },
    { name: 'seasonal', type: 'checkbox', defaultValue: false },
    { name: 'indicativePrice', type: 'number', min: 0, admin: { description: 'Optional. Approximate price per piece.' } },
    { name: 'order', type: 'number', defaultValue: 0 },
  ],
}
