import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getPool, publicName, ready } from "@/lib/db";

export const dynamic = "force-dynamic";

// Must match the game: max ~30 points/sec at top speed.
const MAX_POINTS_PER_SEC = 35;
const MAX_SCORE = 1_000_000;

export async function GET() {
  const pool = getPool();
  if (!pool) return Response.json({ enabled: false, top: [] });
  await ready();
  const { rows } = await pool.query(
    "SELECT display_name AS name, best AS score FROM scores ORDER BY best DESC, updated_at ASC LIMIT 20",
  );
  return Response.json({ enabled: true, top: rows });
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email?.toLowerCase();
  if (!email) return new Response("Not signed in", { status: 401 });
  const pool = getPool();
  if (!pool) return Response.json({ saved: false, reason: "Leaderboard not set up yet" });
  await ready();

  const body = (await req.json().catch(() => ({}))) as { score?: unknown; durationMs?: unknown };
  const score = Math.floor(Number(body.score));
  const durationMs = Number(body.durationMs);
  if (!Number.isFinite(score) || !Number.isFinite(durationMs) || score < 0 || score > MAX_SCORE || durationMs <= 0) {
    return new Response("Invalid score", { status: 400 });
  }
  // Loose anti-cheat: score can't exceed what's possible in the time played.
  if (score > (durationMs / 1000) * MAX_POINTS_PER_SEC + 50) {
    return new Response("Score rejected", { status: 400 });
  }

  const name = publicName(session?.user?.name, email);
  const { rows } = await pool.query(
    `INSERT INTO scores (email, display_name, best) VALUES ($1, $2, $3)
     ON CONFLICT (email) DO UPDATE SET
       display_name = EXCLUDED.display_name,
       best = GREATEST(scores.best, EXCLUDED.best),
       updated_at = CASE WHEN EXCLUDED.best > scores.best THEN now() ELSE scores.updated_at END,
       last_submit = now()
     WHERE scores.last_submit < now() - interval '3 seconds'
     RETURNING best`,
    [email, name, score],
  );
  return Response.json({ saved: rows.length > 0, best: rows[0]?.best ?? null });
}
