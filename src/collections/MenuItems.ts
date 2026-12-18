import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'
import type { CollectionConfig } from 'payload'
import { anyone, isAdmin, isAdminFieldLevel, isAdminOrStaff } from '@/access'
import { requiredInDefaultLocale } from '@/fields/requiredInDefaultLocale'

export const MenuItems: CollectionConfig = {
  slug: 'menu-items',
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  labels: { singular: 'Menu item', plural: 'Menu kafe' },
  admin: { useAsTitle: 'name', group: 'Konten', defaultColumns: ['name', 'category', 'price', 'available'] },
  access: { read: anyone, create: isAdmin, update: isAdminOrStaff, delete: isAdmin },
  defaultSort: 'order',
  fields: [
    { name: 'name', type: 'text', validate: requiredInDefaultLocale, localized: true },
    {
      name: 'category',
      type: 'select',
      required: true,
      options: [
        { label: 'Kopi', value: 'coffee' },
        { label: 'Non-kopi', value: 'non-coffee' },
        { label: 'Makanan', value: 'food' },
      ],
      access: { update: isAdminFieldLevel },
    },
    { name: 'description', type: 'textarea', localized: true, access: { update: isAdminFieldLevel } },
    { name: 'price', type: 'number', required: true, min: 0, access: { update: isAdminFieldLevel } },
    { name: 'image', type: 'upload', relationTo: 'media', access: { update: isAdminFieldLevel } },
    { name: 'branches', type: 'relationship', relationTo: 'branches', hasMany: true, admin: { description: 'Cabang yang menyediakan menu ini.' } },
    { name: 'available', type: 'checkbox', defaultValue: true },
    { name: 'order', type: 'number', defaultValue: 0 },
  ],
}
