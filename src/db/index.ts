import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.ts';

declare global {
  var _postgresPool: Pool | undefined;
  var _pgUnavailableUntil: number | undefined;
}

export function isPgConfigured(): boolean {
  return Boolean(
    process.env.DATABASE_URL ||
      (process.env.SQL_HOST && process.env.SQL_DB_NAME)
  );
}

export function shouldTryPg(): boolean {
  if (!isPgConfigured()) return false;
  if (global._pgUnavailableUntil && Date.now() < global._pgUnavailableUntil) {
    return false;
  }
  return true;
}

export function markPgUnavailable(cooldownMs = 30000): void {
  global._pgUnavailableUntil = Date.now() + cooldownMs;
}

export const createPool = () => {
  if (!global._postgresPool) {
    global._postgresPool = process.env.DATABASE_URL
      ? new Pool({
          connectionString: process.env.DATABASE_URL,
          max: 10,
          connectionTimeoutMillis: 2500,
        })
      : new Pool({
          host: process.env.SQL_HOST,
          user: process.env.SQL_USER,
          password: process.env.SQL_PASSWORD,
          database: process.env.SQL_DB_NAME,
          max: 10,
          connectionTimeoutMillis: 2500,
        });

    global._postgresPool.on('error', (err) => {
      console.error('Unexpected error on idle SQL pool client:', err);
      markPgUnavailable();
    });
  }
  return global._postgresPool;
};

const pool = createPool();
export const db = drizzle(pool, { schema });
