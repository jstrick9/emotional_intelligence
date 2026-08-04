/** Apply the foundation schema without placing database credentials in source control.
 * Usage: SUPABASE_DB_URL='postgresql://...' npm run db:migrate
 */
import fs from 'node:fs/promises';
import pg from 'pg';
const connectionString = process.env.SUPABASE_DB_URL;
if (!connectionString) throw new Error('SUPABASE_DB_URL is required. It is never read from .env.local or committed.');
const client = new pg.Client({ connectionString, ssl: { rejectUnauthorized: true }, connectionTimeoutMillis: 15_000 });
try { await client.connect(); await client.query(await fs.readFile('supabase/migrations/20260804_foundation.sql', 'utf8')); console.log('Foundation migration applied successfully.'); }
finally { await client.end().catch(() => {}); }
