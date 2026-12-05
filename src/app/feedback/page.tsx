import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { requireUser } from "@/lib/session";
import { getPool, ready } from "@/lib/db";
import { FEEDBACK_QUESTIONS, SESSION_NAME } from "@/lib/feedback";
import FeedbackForm from "./FeedbackForm";

export default async function FeedbackPage() {
  await requireUser();
  const session = await getServerSession(authOptions);
  const pool = getPool();
  let done = false;
  if (pool && session?.user?.email) {
    await ready();
    const r = await pool.query("SELECT 1 FROM feedback WHERE email = $1", [session.user.email.toLowerCase()]);
    done = (r.rowCount ?? 0) > 0;
  }
  return (
    <section className="retro-card mx-auto max-w-2xl p-8">
      <h1 className="anime-title font-serif text-4xl font-bold">Session Feedback</h1>
      <p className="mt-1 font-serif tracking-[0.2em] text-brand-purple">感想 · {SESSION_NAME}</p>
      <div className="blade my-5" />
      {done ? (
        <p className="text-lg">You&apos;ve already shared feedback. Thank you! 🙏</p>
      ) : (
        <FeedbackForm questions={FEEDBACK_QUESTIONS} />
      )}
    </section>
  );
}
