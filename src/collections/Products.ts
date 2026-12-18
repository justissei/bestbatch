import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'
import type { CollectionBeforeChangeHook, CollectionConfig, Field } from 'payload'
import { isAdmin, isAdminFieldLevel, isAdminOrStaff, isStaffUser } from '@/access'
import { bilingual } from '@/fields/bilingual'

const beansOnly = (_: unknown, sibling: { type?: string }) => sibling?.type === 'beans'
const adminOnly = { update: isAdminFieldLevel }

type Variant = { id?: string | null; stock?: number | null }

/** Staff may only change stock numbers: they cannot add, remove or rename variants. */
const staffStockOnly: CollectionBeforeChangeHook = ({ data, originalDoc, req, operation }) => {
  if (operation !== 'update' || (req.user as { role?: string } | null)?.role === 'admin') return data
  const stock = new Map(((data.variants ?? []) as Variant[]).map((v) => [v.id, v.stock]))
  data.variants = ((originalDoc?.variants ?? []) as Variant[]).map((v) => ({ ...v, stock: Math.max(0, Number(stock.get(v.id) ?? v.stock) || 0) }))
  return data
}

/** Everything except stock is admin-only to edit; staff see it read-only. */
const adminEdits = (fields: Field[]): Field[] =>
  fields.map((f) => {
    if ('name' in f && f.name === 'variants') return f
    if (f.type === 'collapsible' || f.type === 'row') return { ...f, fields: adminEdits(f.fields) }
    return 'name' in f ? ({ ...f, access: { ...(f as { access?: object }).access, ...adminOnly } } as Field) : f
  })

export const Products: CollectionConfig = {
  slug: 'products',
  hooks: { beforeChange: [staffStockOnly], afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  labels: { singular: 'Product', plural: 'Shop products' },
  admin: { useAsTitle: 'name', group: 'Shop', defaultColumns: ['name', 'type', 'active', 'featured'] },
  access: {
    read: ({ req }) => (isStaffUser(req) ? true : { active: { equals: true } }),
    create: isAdmin,
    update: isAdminOrStaff,
    delete: isAdmin,
  },
  defaultSort: 'order',
  fields: adminEdits([
    {
      name: 'type',
      type: 'select',
      required: true,
      options: [
        { label: 'Beans', value: 'beans' },
        { label: 'Merchandise', value: 'merch' },
      ],
    },
    { name: 'name', type: 'text', required: true, admin: { description: 'Same name on both language sites.' } },
    { name: 'slug', type: 'text', required: true, unique: true, index: true, admin: { description: 'The web address: /shop/<slug>. Lowercase words with dashes, e.g. kerinci-natural. Changing it breaks old links.' } },
    ...bilingual({ name: 'description', label: 'Description', type: 'textarea' }),
    { name: 'images', type: 'upload', relationTo: 'media', hasMany: true },
    { name: 'featured', type: 'checkbox', defaultValue: false, admin: { description: 'Pinned to the top of the "Roast log" on Home. Unticked active beans still show there, newest roast first (max 4).' } },
    { name: 'active', type: 'checkbox', defaultValue: true, admin: { description: 'Untick to hide it from the shop without deleting it.' } },
    { name: 'order', type: 'number', defaultValue: 0, admin: { description: 'Lower numbers show first.' } },
    {
      name: 'variants',
      type: 'array',
      required: true,
      minRows: 1,
      admin: { description: 'Beans: one per weight (250 g, 500 g, 1 kg). Merch: one per size.' },
      fields: [
        { name: 'label', type: 'text', required: true, access: adminOnly },
        { name: 'price', type: 'number', required: true, min: 0, access: adminOnly },
        { name: 'stock', type: 'number', required: true, min: 0, defaultValue: 0, admin: { description: 'Units on hand. Type the real count; each paid order lowers it.' } },
        { name: 'weightGrams', type: 'number', required: true, min: 1, access: adminOnly, admin: { description: 'Shipping weight in grams, packaging included.' } },
      ],
    },
    {
      type: 'collapsible',
      label: 'Bean details',
      admin: { condition: beansOnly },
      fields: [
        { name: 'origin', type: 'text', admin: { description: 'Region, e.g. Kerinci, Jambi.' } },
        ...bilingual({ name: 'process', label: 'Process', type: 'text' }),
        ...bilingual({ name: 'tastingNotes', label: 'Tasting notes', type: 'text', admin: { description: 'Separate with commas.' } }),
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
        { name: 'lot', type: 'text', admin: { description: 'Roast batch code printed on the bag, e.g. BB-0412. Lets a customer trace the bag to its roast.' } },
        { name: 'roastDate', type: 'date' },
      ],
    },
  ]),
}
