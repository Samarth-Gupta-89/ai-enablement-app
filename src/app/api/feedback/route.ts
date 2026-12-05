import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getPool, ready } from "@/lib/db";
import { FEEDBACK_QUESTIONS } from "@/lib/feedback";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email?.toLowerCase();
  if (!email) return new Response("Not signed in", { status: 401 });
  const pool = getPool();
  if (!pool) return new Response("Feedback storage not set up", { status: 503 });
  await ready();

  const body = (await req.json().catch(() => ({}))) as { answers?: unknown; comment?: unknown };
  const answers = body.answers;
  const valid =
    Array.isArray(answers) &&
    answers.length === FEEDBACK_QUESTIONS.length &&
    answers.every((a, i) => Number.isInteger(a) && a >= 0 && a < FEEDBACK_QUESTIONS[i].options.length);
  if (!valid) return new Response("Please answer all questions", { status: 400 });
  const comment = typeof body.comment === "string" ? body.comment.slice(0, 1000) : null;

  const { rowCount } = await pool.query(
    "INSERT INTO feedback (email, answers, comment) VALUES ($1, $2, $3) ON CONFLICT (email) DO NOTHING",
    [email, JSON.stringify(answers), comment],
  );
  if (!rowCount) return new Response("You've already submitted feedback. Thank you!", { status: 409 });
  return Response.json({ ok: true });
}
