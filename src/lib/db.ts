import { Pool } from "pg";

// Railway Postgres provides DATABASE_URL. Without it, the leaderboard is disabled.
const url = process.env.DATABASE_URL;

const g = globalThis as unknown as { _pool?: Pool; _ready?: Promise<void> };

export function getPool(): Pool | null {
  if (!url) return null;
  if (!g._pool) {
    g._pool = new Pool({ connectionString: url, max: 5 });
    g._ready = g._pool
      .query(
        `CREATE TABLE IF NOT EXISTS scores (
           email TEXT PRIMARY KEY,
           display_name TEXT NOT NULL,
           best INTEGER NOT NULL,
           last_submit TIMESTAMPTZ NOT NULL DEFAULT now(),
           updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
         )`,
      )
      .then(() =>
        g._pool!.query(
          `CREATE TABLE IF NOT EXISTS feedback (
             email TEXT PRIMARY KEY,
             answers JSONB NOT NULL,
             comment TEXT,
             created_at TIMESTAMPTZ NOT NULL DEFAULT now()
           )`,
        ),
      )
      .then(() => undefined);
  }
  return g._pool;
}

export async function ready() {
  getPool();
  await g._ready;
}

/** Public-safe name: first name + last initial. Never expose emails. */
export function publicName(name?: string | null, email?: string | null) {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0]} ${parts[parts.length - 1][0].toUpperCase()}.`;
  if (parts.length === 1) return parts[0];
  return (email ?? "Player").split("@")[0].slice(0, 12);
}
