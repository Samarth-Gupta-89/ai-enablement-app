"use client";
import { useState } from "react";

export default function FeedbackForm({ questions }: { questions: { q: string; options: string[] }[] }) {
  const [answers, setAnswers] = useState<(number | null)[]>(questions.map(() => null));
  const [comment, setComment] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
  const complete = answers.every((a) => a !== null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!complete) return;
    setStatus("sending");
    const res = await fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answers, comment }),
    });
    if (res.ok) {
      setStatus("done");
    } else {
      setStatus("error");
      setMsg(await res.text());
    }
  }

  if (status === "done") return <p className="text-lg">Thank you! Your feedback has been recorded. 🙏</p>;

  return (
    <form onSubmit={submit} className="space-y-6">
      {questions.map((item, qi) => (
        <fieldset key={qi}>
          <legend className="mb-2 font-serif text-lg font-bold text-brand-purple-dark">
            {qi + 1}. {item.q}
          </legend>
          <div className="flex flex-wrap gap-2">
            {item.options.map((opt, oi) => (
              <button
                type="button"
                key={opt}
                onClick={() => setAnswers(answers.map((a, i) => (i === qi ? oi : a)))}
                className={`rounded-md border-2 border-ink px-3 py-1.5 text-sm font-medium ${
                  answers[qi] === oi ? "bg-brand-blue text-white shadow-[3px_3px_0_var(--ink)]" : "bg-white hover:bg-brand-yellow/30"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </fieldset>
      ))}
      <div>
        <label className="mb-2 block font-serif text-lg font-bold text-brand-purple-dark">Anything else? (optional)</label>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={1000}
          rows={3}
          className="w-full rounded-md border-2 border-ink p-2"
        />
      </div>
      {status === "error" && <p className="text-brand-red">{msg}</p>}
      <button disabled={!complete || status === "sending"} className="retro-btn bg-brand-red text-white disabled:opacity-50">
        {status === "sending" ? "Sending…" : "Submit feedback"}
      </button>
    </form>
  );
}
