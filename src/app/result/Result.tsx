"use client";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { MAX_SCORE, type Level } from "@/lib/quiz";

const STYLE: Record<Level, { color: string; blurb: string }> = {
  Beginner: { color: "bg-brand-yellow text-ink", blurb: "You're just getting started. Great place to be: the basics pay off fast." },
  Medium: { color: "bg-brand-blue text-white", blurb: "You use AI regularly. Next step: better prompts and repeatable workflows." },
  Advanced: { color: "bg-brand-red text-white", blurb: "You're building with AI. You could help others level up." },
};

const read = () => localStorage.getItem("aiQuizResult");

export default function Result() {
  const raw = useSyncExternalStore(() => () => {}, read, () => null);
  if (!raw) {
    return (
      <div className="text-center">
        <p>No result yet.</p>
        <Link href="/quiz" className="text-brand-blue underline">Take the quiz</Link>
      </div>
    );
  }
  const { total, level } = JSON.parse(raw) as { total: number; level: Level };
  const s = STYLE[level];

  return (
    <section className="retro-card flex flex-col items-center gap-6 p-10 text-center">
      <p className="font-serif text-lg tracking-[0.3em] text-brand-purple">YOUR RANK · 階級</p>
      <span className={`retro-btn px-10 py-4 font-serif text-4xl normal-case ${s.color}`}>{level}</span>
      <p className="text-gray-600">Score: {total} / {MAX_SCORE}</p>
      <div className="blade" />
      <p className="max-w-lg text-lg">{s.blurb}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/game" className="retro-btn bg-brand-purple text-white">
          Play the game
        </Link>
        <Link href="/learn" className="retro-btn bg-brand-blue text-white">
          Chat with AI tutor
        </Link>
        <Link href="/quiz" className="retro-btn bg-white text-ink">
          Retake
        </Link>
      </div>
    </section>
  );
}
