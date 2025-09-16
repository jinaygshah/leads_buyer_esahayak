import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

pool.connect()
  .then((client) => {
    console.log('✅ Connected to Postgres');
    client.release();
  })
  .catch((err) => {
    console.error('❌ Connection error:', err.message);
  });

export const db = drizzle(pool, { schema });