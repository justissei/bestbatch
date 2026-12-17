import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'
import type { CollectionConfig } from 'payload'
import { isAdmin, isAdminFieldLevel, isStaffUser } from '@/access'

const beansOnly = (_: unknown, sibling: { type?: string }) => sibling?.type === 'beans'

export const Products: CollectionConfig = {
  slug: 'products',
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  labels: { singular: 'Produk', plural: 'Produk toko' },
  admin: { useAsTitle: 'name', group: 'Toko', defaultColumns: ['name', 'type', 'active', 'featured'] },
  access: {
    read: ({ req }) => (isStaffUser(req) ? true : { active: { equals: true } }),
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  defaultSort: 'order',
  fields: [
    {
      name: 'type',
      type: 'select',
      required: true,
      options: [
        { label: 'Biji kopi', value: 'beans' },
        { label: 'Merchandise', value: 'merch' },
      ],
    },
    { name: 'name', type: 'text', required: true, localized: true },
    { name: 'slug', type: 'text', required: true, unique: true, index: true },
    { name: 'description', type: 'textarea', localized: true },
    { name: 'images', type: 'upload', relationTo: 'media', hasMany: true },
    { name: 'featured', type: 'checkbox', defaultValue: false },
    { name: 'active', type: 'checkbox', defaultValue: true },
    { name: 'order', type: 'number', defaultValue: 0 },
    {
      name: 'variants',
      type: 'array',
      required: true,
      minRows: 1,
      admin: { description: 'Beans: per berat (250g, 500g, 1kg). Merch: per ukuran.' },
      fields: [
        { name: 'label', type: 'text', required: true, localized: true },
        { name: 'price', type: 'number', required: true, min: 0, access: { update: isAdminFieldLevel } },
        { name: 'stock', type: 'number', required: true, min: 0, defaultValue: 0 },
        { name: 'weightGrams', type: 'number', required: true, min: 1, admin: { description: 'Berat kirim termasuk kemasan.' } },
      ],
    },
    {
      type: 'collapsible',
      label: 'Detail biji kopi',
      admin: { condition: beansOnly },
      fields: [
        { name: 'origin', type: 'text', localized: true },
        { name: 'process', type: 'text', localized: true },
        { name: 'tastingNotes', type: 'text', localized: true, admin: { description: 'Pisahkan dengan koma.' } },
        {
          name: 'roastProfile',
          type: 'select',
          options: [
            { label: 'Light', value: 'light' },
            { label: 'Medium', value: 'medium' },
            { label: 'Medium-dark', value: 'medium-dark' },
            { label: 'Dark', value: 'dark' },
          ],
        },
        { name: 'lot', type: 'text' },
        { name: 'roastDate', type: 'date' },
      ],
    },
  ],
}
