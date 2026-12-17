import type { Access, FieldAccess, PayloadRequest } from 'payload'

type Role = 'admin' | 'staff'
const roleOf = (req: PayloadRequest): Role | null =>
  req.user?.collection === 'users' ? ((req.user as { role?: Role }).role ?? null) : null

export const anyone: Access = () => true
export const isAdmin: Access = ({ req }) => roleOf(req) === 'admin'
export const isAdminOrStaff: Access = ({ req }) => roleOf(req) !== null
export const isAdminFieldLevel: FieldAccess = ({ req }) => roleOf(req) === 'admin'
export const isAdminOrStaffFieldLevel: FieldAccess = ({ req }) => roleOf(req) !== null

/** Staff and admins see drafts; everyone else only published docs. */
export const publishedOrStaff: Access = ({ req }) =>
  roleOf(req) !== null ? true : { _status: { equals: 'published' } }

export const isStaffUser = (req: PayloadRequest) => roleOf(req) !== null
