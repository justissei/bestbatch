import { headers } from 'next/headers'
import type { Customer } from '@/payload-types'
import { payload } from '@/lib/payload'

/** The logged-in shop customer, or null (staff users are not customers). */
export async function getCurrentCustomer(): Promise<Customer | null> {
  const p = await payload()
  const { user } = await p.auth({ headers: await headers() })
  return user?.collection === 'customers' ? (user as Customer) : null
}
