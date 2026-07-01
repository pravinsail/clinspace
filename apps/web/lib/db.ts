import "server-only";

import { Pool, type PoolClient, type QueryResultRow } from "pg";

declare global {
  // eslint-disable-next-line no-var
  var __clinspacePool: Pool | undefined;
}

function getDatabaseUrl() {
  return process.env.DATABASE_URL ?? "";
}

export function isDatabaseConfigured() {
  return getDatabaseUrl().length > 0;
}

function createPool() {
  return new Pool({
    connectionString: getDatabaseUrl(),
    max: 5,
    idleTimeoutMillis: 30_000
  });
}

export function getPool() {
  if (!isDatabaseConfigured()) {
    throw new Error("DATABASE_URL is not configured");
  }

  if (!globalThis.__clinspacePool) {
    globalThis.__clinspacePool = createPool();
  }

  return globalThis.__clinspacePool;
}

export async function query<T extends QueryResultRow>(text: string, values: unknown[] = []) {
  const pool = getPool();
  return pool.query<T>(text, values);
}

export async function withTransaction<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await getPool().connect();
  try {
    await client.query("begin");
    const result = await work(client);
    await client.query("commit");
    return result;
  } catch (error) {
    await client.query("rollback");
    throw error;
  } finally {
    client.release();
  }
}
