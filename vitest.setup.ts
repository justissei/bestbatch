import 'dotenv/config'

// Tests never touch the app schema.
process.env.DATABASE_SCHEMA = 'bestbatch_test'
