import Link from "next/link";
import { getPool, ready } from "@/lib/db";

export const dynamic = "force-dynamic";

// Public page: no sign-in. Shows first name + last initial only.
export default async function LeaderboardPage() {
  const pool = getPool();
  let rows: { name: string; score: number }[] = [];
  if (pool) {
    await ready();
    rows = (
      await pool.query("SELECT display_name AS name, best AS score FROM scores ORDER BY best DESC, updated_at ASC LIMIT 20")
    ).rows;
  }
  const medal = ["bg-brand-yellow", "bg-gray-200", "bg-orange-200"];

  return (
    <section className="retro-card mx-auto max-w-xl p-8">
      <h1 className="anime-title text-center font-serif text-4xl font-bold">Leaderboard</h1>
      <p className="mt-1 text-center font-serif tracking-[0.3em] text-brand-purple">番付 · TOP 20</p>
      <div className="blade mx-auto my-5" />
      {!pool ? (
        <p className="text-center text-gray-600">Leaderboard isn&apos;t set up yet.</p>
      ) : rows.length === 0 ? (
        <p className="text-center text-gray-600">No scores yet. Be the first!</p>
      ) : (
        <ol className="space-y-2">
          {rows.map((r, i) => (
            <li key={i} className={`flex items-center justify-between rounded-md border-2 border-ink px-4 py-2 ${medal[i] ?? "bg-white"}`}>
              <span className="font-bold">
                <span className="mr-3 inline-block w-6 text-right">{i + 1}</span>
                {r.name}
              </span>
              <span className="font-mono font-bold">{r.score}</span>
            </li>
          ))}
        </ol>
      )}
      <div className="mt-6 text-center">
        <Link href="/game" className="retro-btn bg-brand-purple text-white">Play</Link>
      </div>
    </section>
  );
}
