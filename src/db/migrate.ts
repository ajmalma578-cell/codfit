import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import pg from 'pg';
import path from 'node:path';
import * as schema from './schema.ts';

const { Pool } = pg;

async function runMigrations() {
  const connectionString = (process.env.DATABASE_URL || '').trim();
  if (!connectionString) {
    console.error(
      'Error: DATABASE_URL is not set in your .env file. Set DATABASE_URL=postgresql://user:password@host:5432/dbname before running db:migrate.'
    );
    process.exit(1);
  }

  const useSsl =
    process.env.DATABASE_SSL === 'true' ||
    process.env.NODE_ENV === 'production' ||
    connectionString.includes('sslmode=require');

  const pool = new Pool({
    connectionString,
    ...(useSsl ? { ssl: { rejectUnauthorized: false } } : {}),
  });

  try {
    console.log('Connecting to PostgreSQL and applying migrations from ./drizzle ...');
    const db = drizzle(pool, { schema });
    await migrate(db, { migrationsFolder: path.resolve(process.cwd(), 'drizzle') });
    console.log('PostgreSQL migrations completed successfully.');
  } catch (error) {
    console.error('Migration failed:', error instanceof Error ? error.message : error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

void runMigrations();
