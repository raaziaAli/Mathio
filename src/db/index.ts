import "server-only";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { drizzle as drizzlePostgres, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import { migrate as migratePostgres } from "drizzle-orm/postgres-js/migrator";
import * as schema from "./schema";

export type DB = PostgresJsDatabase<typeof schema>;

const MIGRATIONS = path.join(process.cwd(), "drizzle");

/**
 * Production: set DATABASE_URL to any Postgres database (Supabase, Neon, RDS...).
 * Local development: with no DATABASE_URL, an embedded Postgres (PGlite) stores data in .data/pglite.
 * Migrations in ./drizzle run automatically on first use.
 */
async function connect(): Promise<DB> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const postgres = (await import("postgres")).default;
    const db = drizzlePostgres(postgres(url, { prepare: false }), { schema });
    await migratePostgres(db, { migrationsFolder: MIGRATIONS });
    return db;
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");
  const dir = process.env.PGLITE_DIR ?? path.join(process.cwd(), ".data", "pglite");
  if (dir !== "memory") mkdirSync(dir, { recursive: true }); // PGlite does not create parent folders.
  const client = dir === "memory" ? new PGlite() : new PGlite(dir);
  const db = drizzle(client, { schema });
  await migrate(db, { migrationsFolder: MIGRATIONS });
  // Both drivers expose the same query API; we type against postgres-js.
  return db as unknown as DB;
}

const globalForDb = globalThis as unknown as { mathioDb?: Promise<DB> };

export function getDb(): Promise<DB> {
  globalForDb.mathioDb ??= connect();
  return globalForDb.mathioDb;
}

export { schema };
