import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'
import type { CollectionConfig } from 'payload'
import { anyone, isAdmin, isAdminFieldLevel, isAdminOrStaff } from '@/access'
import { bilingual } from '@/fields/bilingual'

export const MenuItems: CollectionConfig = {
  slug: 'menu-items',
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  labels: { singular: 'Menu item', plural: 'Café menu' },
  admin: { useAsTitle: 'name', group: 'Content', defaultColumns: ['name', 'category', 'price', 'available'] },
  access: { read: anyone, create: isAdmin, update: isAdminOrStaff, delete: isAdmin },
  defaultSort: 'order',
  fields: [
    { name: 'name', type: 'text', required: true, admin: { description: 'Same name on both language sites.' } },
    {
      name: 'category',
      type: 'select',
      required: true,
      options: [
        { label: 'Coffee', value: 'coffee' },
        { label: 'Non-coffee', value: 'non-coffee' },
        { label: 'Food', value: 'food' },
      ],
      access: { update: isAdminFieldLevel },
    },
    ...bilingual({ name: 'description', label: 'Description', type: 'textarea', access: { update: isAdminFieldLevel } }),
    { name: 'price', type: 'number', required: true, min: 0, access: { update: isAdminFieldLevel } },
    { name: 'image', type: 'upload', relationTo: 'media', access: { update: isAdminFieldLevel } },
    { name: 'branches', type: 'relationship', relationTo: 'branches', hasMany: true, admin: { description: 'Branches that serve this item.' } },
    { name: 'available', type: 'checkbox', defaultValue: true },
    { name: 'order', type: 'number', defaultValue: 0 },
  ],
}
