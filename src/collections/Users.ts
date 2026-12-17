import type { CollectionConfig } from 'payload'
import { isAdmin, isAdminFieldLevel } from '@/access'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: { useAsTitle: 'email', group: 'Admin' },
  auth: { maxLoginAttempts: 5, lockTime: 10 * 60 * 1000 },
  access: {
    // First user is created through the admin "create first user" screen.
    create: async ({ req }) => isAdmin({ req }) || (await req.payload.count({ collection: 'users' })).totalDocs === 0,
    read: ({ req }) => (req.user?.collection === 'users' ? true : false),
    update: ({ req }) => (req.user?.collection === 'users' && (req.user as { role?: string }).role === 'admin' ? true : { id: { equals: req.user?.id } }),
    delete: isAdmin,
    admin: ({ req }) => req.user?.collection === 'users',
  },
  fields: [
    { name: 'name', type: 'text' },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'staff',
      options: [
        { label: 'Admin', value: 'admin' },
        { label: 'Staff', value: 'staff' },
      ],
      access: { update: isAdminFieldLevel },
      saveToJWT: true,
    },
  ],
}
