import type { Access, CollectionBeforeChangeHook, CollectionConfig } from 'payload'
import { isAdmin, isStaffUser } from '@/access'
import { resetEmailHTML, verifyEmailHTML } from '@/emails/accountEmails'

const selfOrStaff: Access = ({ req }) => {
  if (isStaffUser(req)) return true
  if (req.user?.collection === 'customers') return { id: { equals: req.user.id } }
  return false
}

/** Visitors and customers cannot mark an account verified; only the email link or staff can. */
const guardVerified: CollectionBeforeChangeHook = ({ data, req, originalDoc }) => {
  // The email-link verify writes straight to the DB, so this only stops self-service flips via the API.
  if (!isStaffUser(req) && '_verified' in data) data._verified = originalDoc?._verified ?? false
  return data
}

export const Customers: CollectionConfig = {
  slug: 'customers',
  hooks: { beforeChange: [guardVerified] },
  labels: { singular: 'Customer', plural: 'Customers' },
  admin: { useAsTitle: 'email', group: 'Sales', defaultColumns: ['email', 'name', 'phone', 'createdAt'] },
  auth: {
    // Off until Resend has a verified sending domain (it only mails the account owner before that). Set REQUIRE_EMAIL_VERIFY=true to turn on.
    verify: process.env.REQUIRE_EMAIL_VERIFY === 'true'
      ? { generateEmailSubject: () => 'Verifikasi email Best Batch / Verify your email', generateEmailHTML: verifyEmailHTML }
      : false,
    forgotPassword: { generateEmailSubject: () => 'Atur ulang password Best Batch / Reset your password', generateEmailHTML: resetEmailHTML },
    maxLoginAttempts: 5,
    lockTime: 10 * 60 * 1000,
    tokenExpiration: 60 * 60 * 24 * 30,
    cookies: { sameSite: 'Lax', secure: process.env.NODE_ENV === 'production' },
  },
  access: {
    create: () => true,
    read: selfOrStaff,
    update: ({ req }) => (req.user?.collection === 'customers' ? { id: { equals: req.user.id } } : isAdmin({ req })),
    delete: isAdmin,
    admin: () => false,
  },
  fields: [
    { name: 'name', type: 'text', required: true, maxLength: 120 },
    { name: 'phone', type: 'text', maxLength: 40 },
    {
      name: 'addresses',
      type: 'array',
      maxRows: 10,
      fields: [
        { name: 'label', type: 'text', maxLength: 40 },
        { name: 'recipient', type: 'text', required: true },
        { name: 'phone', type: 'text', required: true },
        { name: 'line1', type: 'textarea', required: true },
        { name: 'city', type: 'text', required: true },
        { name: 'province', type: 'text', required: true },
        { name: 'postalCode', type: 'text', required: true },
        { name: 'isPrimary', type: 'checkbox', defaultValue: false },
      ],
    },
  ],
}
