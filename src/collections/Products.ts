import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'
import type { CollectionBeforeChangeHook, CollectionConfig } from 'payload'
import { isAdmin, isAdminFieldLevel, isStaffUser } from '@/access'
import { requiredInDefaultLocale } from '@/fields/requiredInDefaultLocale'

const beansOnly = (_: unknown, sibling: { type?: string }) => sibling?.type === 'beans'


type Variant = { id?: string | null; stock?: number | null; stockAdjust?: number | null }

/**
 * Saves from the admin/API never write the stock number they loaded (it may be stale after checkouts).
 * They keep the live value and apply stockAdjust as a delta. Server code (seed, no user) may set stock directly.
 */
const keepLiveStock: CollectionBeforeChangeHook = ({ data, originalDoc, req, operation }) => {
  if (!req.user || !Array.isArray(data.variants)) return data
  const live = new Map<string, number>(((originalDoc?.variants ?? []) as Variant[]).map((v) => [v.id ?? '', v.stock ?? 0]))
  data.variants = (data.variants as Variant[]).map((v) => {
    const base = operation === 'update' && v.id && live.has(v.id) ? live.get(v.id)! : (v.stock ?? 0)
    return { ...v, stock: Math.max(0, base + (Number(v.stockAdjust) || 0)), stockAdjust: 0 }
  })
  return data
}

export const Products: CollectionConfig = {
  slug: 'products',
  hooks: { beforeChange: [keepLiveStock], afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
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
    { name: 'name', type: 'text', validate: requiredInDefaultLocale, localized: true },
    { name: 'slug', type: 'text', required: true, unique: true, index: true },
    { name: 'description', type: 'textarea', localized: true },
    { name: 'images', type: 'upload', relationTo: 'media', hasMany: true },
    { name: 'featured', type: 'checkbox', defaultValue: false, admin: { description: 'Disematkan paling atas di "Roast log" Home. Tanpa centang, biji aktif tetap tampil, urut tanggal sangrai terbaru (maks. 4).' } },
    { name: 'active', type: 'checkbox', defaultValue: true },
    { name: 'order', type: 'number', defaultValue: 0 },
    {
      name: 'variants',
      type: 'array',
      required: true,
      minRows: 1,
      admin: { description: 'Beans: per berat (250g, 500g, 1kg). Merch: per ukuran.' },
      fields: [
        { name: 'label', type: 'text', validate: requiredInDefaultLocale, localized: true },
        { name: 'price', type: 'number', required: true, min: 0, access: { update: isAdminFieldLevel } },
        { name: 'stock', type: 'number', required: true, min: 0, defaultValue: 0, admin: { readOnly: true, description: 'Stok saat ini. Ubah lewat "Tambah/kurangi stok".' } },
        { name: 'stockAdjust', type: 'number', defaultValue: 0, admin: { description: 'Tambah/kurangi stok: isi +10 setelah restock, -2 untuk barang rusak. Kembali ke 0 setelah disimpan.' } },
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
