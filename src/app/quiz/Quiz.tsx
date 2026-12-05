"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { QUESTIONS, MAX_SCORE, levelFor } from "@/lib/quiz";

export default function Quiz({ firstName }: { firstName: string }) {
  const router = useRouter();
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const current = QUESTIONS[i];

  function choose(score: number) {
    const next = [...answers.slice(0, i), score];
    setAnswers(next);
    if (i + 1 < QUESTIONS.length) {
      setI(i + 1);
    } else {
      const total = next.reduce((a, b) => a + b, 0);
      // TODO: save to a database once we pick one. For now, the browser keeps it.
      localStorage.setItem("aiQuizResult", JSON.stringify({ total, level: levelFor(total), at: Date.now() }));
      router.push("/result");
    }
  }

  return (
    <section className="retro-card mx-auto max-w-2xl p-8">
      <p className="text-sm text-gray-500">Hi {firstName}. Trial {i + 1} of {QUESTIONS.length}</p>
      <div className="mt-2 h-3 w-full rounded border-2 border-ink bg-white">
        <div
          className="h-full bg-gradient-to-r from-brand-blue to-brand-purple transition-all"
          style={{ width: `${(i / QUESTIONS.length) * 100}%` }}
        />
      </div>
      <h2 className="mt-8 font-serif text-2xl font-bold text-brand-purple-dark">{current.q}</h2>
      <div className="mt-6 grid gap-3">
        {current.options.map((opt, score) => (
          <button
            key={opt}
            onClick={() => choose(score)}
            className="rounded-md border-[3px] border-ink bg-white px-5 py-4 text-left font-medium shadow-[3px_3px_0_var(--ink)] transition hover:-translate-y-0.5 hover:bg-brand-yellow/30 active:translate-x-[3px] active:translate-y-[3px] active:shadow-none"
          >
            {opt}
          </button>
        ))}
      </div>
      {i > 0 && (
        <button onClick={() => setI(i - 1)} className="mt-6 text-sm text-brand-blue hover:underline">
          ← Back
        </button>
      )}
      <p className="sr-only">Max score {MAX_SCORE}</p>
    </section>
  );
}
