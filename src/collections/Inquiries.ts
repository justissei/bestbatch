import type { CollectionConfig } from 'payload'
import { anyone, isAdmin, isAdminOrStaff, isAdminOrStaffFieldLevel } from '@/access'

export const Inquiries: CollectionConfig = {
  slug: 'inquiries',
  labels: { singular: 'Inquiry', plural: 'Inquiries' },
  admin: { useAsTitle: 'name', group: 'Sales', defaultColumns: ['name', 'type', 'businessName', 'status', 'createdAt'] },
  access: { read: isAdminOrStaff, create: anyone, update: isAdminOrStaff, delete: isAdmin },
  fields: [
    {
      name: 'type',
      type: 'select',
      required: true,
      options: [
        { label: 'Wholesale beans', value: 'wholesale' },
        { label: 'Pastry supply', value: 'pastry-supply' },
        { label: 'Corporate order', value: 'corporate' },
        { label: 'Collaboration', value: 'collaboration' },
        { label: 'General question', value: 'contact' },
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
        { label: 'New', value: 'new' },
        { label: 'In progress', value: 'in-progress' },
        { label: 'Closed', value: 'closed' },
      ],
      // Visitors can't set status on create; it always starts as "new".
      access: { create: isAdminOrStaffFieldLevel, update: isAdminOrStaffFieldLevel },
      admin: { position: 'sidebar' },
    },
  ],
}
