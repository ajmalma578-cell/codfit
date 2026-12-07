import { drizzle, NodePgDatabase } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import pg from 'pg';
import path from 'node:path';
import * as schema from './schema.ts';

const { Pool } = pg;

declare global {
  var _codfitPgPool: pg.Pool | undefined;
  var _codfitPgPoolUrl: string | undefined;
  var _codfitPgReady: boolean | undefined;
}

export interface PostgresConnectionStatus {
  configured: boolean;
  connected: boolean;
  sslEnabled: boolean;
  engine: 'postgresql' | 'sqlite-fallback';
  error?: string;
}

let lastConnectionError: string | undefined;

export function getDatabaseUrl(): string {
  return (process.env.DATABASE_URL || '').trim();
}

export function shouldUseDatabaseSsl(connectionString: string): boolean {
  const sslEnv = (process.env.DATABASE_SSL || '').trim().toLowerCase();
  if (sslEnv === 'true' || sslEnv === '1' || sslEnv === 'require') return true;
  if (sslEnv === 'false' || sslEnv === '0') return false;
  return (
    connectionString.includes('sslmode=require') ||
    connectionString.includes('neon.tech') ||
    process.env.NODE_ENV === 'production'
  );
}

export function createOrGetPgPool(): pg.Pool | null {
  const connectionString = getDatabaseUrl();
  if (!connectionString) {
    return null;
  }

  // Recreate pool if DATABASE_URL changed
  if (global._codfitPgPool && global._codfitPgPoolUrl !== connectionString) {
    void global._codfitPgPool.end().catch(() => {});
    global._codfitPgPool = undefined;
    global._codfitPgReady = false;
  }

  if (!global._codfitPgPool) {
    const useSsl = shouldUseDatabaseSsl(connectionString);

    global._codfitPgPool = new Pool({
      connectionString,
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
      ...(useSsl ? { ssl: { rejectUnauthorized: false } } : {}),
    });
    global._codfitPgPoolUrl = connectionString;

    global._codfitPgPool.on('error', (err) => {
      console.error('[CODFIT PostgreSQL Pool Error]:', err.message);
      lastConnectionError = 'PostgreSQL connection error occurred.';
      global._codfitPgReady = false;
    });
  }

  return global._codfitPgPool;
}

export function getPgDrizzle(): NodePgDatabase<typeof schema> | null {
  const pool = createOrGetPgPool();
  if (!pool) return null;
  return drizzle(pool, { schema });
}

export async function verifyAndInitializePostgres(): Promise<PostgresConnectionStatus> {
  const connectionString = getDatabaseUrl();
  const sslEnabled = connectionString ? shouldUseDatabaseSsl(connectionString) : false;

  if (!connectionString) {
    global._codfitPgReady = false;
    return {
      configured: false,
      connected: false,
      sslEnabled: false,
      engine: 'sqlite-fallback',
    };
  }

  const pool = createOrGetPgPool();
  if (!pool) {
    global._codfitPgReady = false;
    return {
      configured: true,
      connected: false,
      sslEnabled,
      engine: 'sqlite-fallback',
      error: 'Could not initialize PostgreSQL pool.',
    };
  }

  try {
    // 1. Test live connection
    const client = await pool.connect();
    try {
      await client.query('SELECT 1');
    } finally {
      client.release();
    }

    // 2. Apply Drizzle SQL migrations automatically from ./drizzle folder
    const db = drizzle(pool, { schema });
    const migrationsFolder = path.resolve(process.cwd(), 'drizzle');
    await migrate(db, { migrationsFolder });

    global._codfitPgReady = true;
    lastConnectionError = undefined;
    console.log('[CODFIT Database] PostgreSQL connected and migrations verified.');
    return {
      configured: true,
      connected: true,
      sslEnabled,
      engine: 'postgresql',
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown PostgreSQL connection error';
    console.warn(
      '[CODFIT Database] PostgreSQL unreachable or unconfigured; continuing with local SQLite fallback:',
      msg
    );
    global._codfitPgReady = false;
    lastConnectionError = 'PostgreSQL connection could not be established; using local database fallback.';
    return {
      configured: true,
      connected: false,
      sslEnabled,
      engine: 'sqlite-fallback',
      error: lastConnectionError,
    };
  }
}

export function isPostgresActive(): boolean {
  return Boolean(global._codfitPgReady && getDatabaseUrl());
}

export function getCurrentDatabaseStatus(): PostgresConnectionStatus {
  const url = getDatabaseUrl();
  const configured = Boolean(url);
  const connected = isPostgresActive();
  const sslEnabled = configured ? shouldUseDatabaseSsl(url) : false;
  return {
    configured,
    connected,
    sslEnabled,
    engine: connected ? 'postgresql' : 'sqlite-fallback',
    ...(lastConnectionError ? { error: lastConnectionError } : {}),
  };
}
