import type { CollectionConfig } from 'payload'
import { anyone, isAdmin, isAdminOrStaff, isAdminOrStaffFieldLevel } from '@/access'

export const Inquiries: CollectionConfig = {
  slug: 'inquiries',
  labels: { singular: 'Pertanyaan', plural: 'Pertanyaan & kerja sama' },
  admin: { useAsTitle: 'name', group: 'Penjualan', defaultColumns: ['name', 'type', 'businessName', 'status', 'createdAt'] },
  access: { read: isAdminOrStaff, create: anyone, update: isAdminOrStaff, delete: isAdmin },
  fields: [
    {
      name: 'type',
      type: 'select',
      required: true,
      options: [
        { label: 'Wholesale biji kopi', value: 'wholesale' },
        { label: 'Suplai pastry', value: 'pastry-supply' },
        { label: 'Pesanan korporat', value: 'corporate' },
        { label: 'Kolaborasi', value: 'collaboration' },
        { label: 'Pertanyaan umum', value: 'contact' },
      ],
    },
    { name: 'businessName', type: 'text', maxLength: 160 },
    { name: 'name', type: 'text', required: true, maxLength: 120 },
    { name: 'email', type: 'email', required: true },
    { name: 'phone', type: 'text', required: true, maxLength: 40 },
    { name: 'message', type: 'textarea', required: true, maxLength: 2000 },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'new',
      options: [
        { label: 'Baru', value: 'new' },
        { label: 'Diproses', value: 'in-progress' },
        { label: 'Selesai', value: 'closed' },
      ],
      // Visitors can't set status on create; it always starts as "new".
      access: { create: isAdminOrStaffFieldLevel, update: isAdminOrStaffFieldLevel },
      admin: { position: 'sidebar' },
    },
  ],
}
