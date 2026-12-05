import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { getPool, ready } from "@/lib/db";
import { FEEDBACK_QUESTIONS, SESSION_NAME, isAdmin } from "@/lib/feedback";

export default async function FeedbackResults() {
  const user = await requireUser();
  if (!isAdmin(user.email)) notFound();
  const pool = getPool();
  if (!pool) return <p>Database not set up.</p>;
  await ready();
  const { rows } = await pool.query<{ answers: number[]; comment: string | null }>(
    "SELECT answers, comment FROM feedback ORDER BY created_at DESC",
  );
  const total = rows.length;

  return (
    <section className="retro-card mx-auto max-w-3xl p-8">
      <h1 className="font-serif text-3xl font-bold text-brand-purple-dark">Feedback results</h1>
      <p className="text-gray-600">{SESSION_NAME} · {total} response{total === 1 ? "" : "s"} · admin only</p>
      <div className="mt-6 space-y-6">
        {FEEDBACK_QUESTIONS.map((item, qi) => {
          const counts = item.options.map((_, oi) => rows.filter((r) => r.answers[qi] === oi).length);
          return (
            <div key={qi}>
              <h2 className="font-serif text-lg font-bold">{qi + 1}. {item.q}</h2>
              <div className="mt-2 space-y-1">
                {item.options.map((opt, oi) => {
                  const pct = total ? Math.round((counts[oi] / total) * 100) : 0;
                  return (
                    <div key={opt} className="flex items-center gap-3 text-sm">
                      <span className="w-36 shrink-0">{opt}</span>
                      <div className="h-4 flex-1 rounded border-2 border-ink bg-white">
                        <div className="h-full bg-brand-blue" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="w-20 text-right font-mono">{counts[oi]} ({pct}%)</span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
        <div>
          <h2 className="font-serif text-lg font-bold">Comments</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
            {rows.filter((r) => r.comment?.trim()).map((r, i) => <li key={i}>{r.comment}</li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}
