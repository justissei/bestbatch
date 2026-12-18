import 'dotenv/config'

// Tests never touch the app schema.
process.env.DATABASE_SCHEMA = 'bestbatch_test'
// Tests never send real email (Resend refuses unverified recipients anyway).
process.env.RESEND_API_KEY = ''
