"use client";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";

export default function Header() {
  const { data } = useSession();
  return (
    <header className="w-full bg-brand-purple text-white">
      <div className="checker-band" />
      <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
        <Link href="/" className="font-serif text-2xl font-bold tracking-wide">
          <span className="text-brand-yellow">AI</span> Enablement
          <span className="ml-2 align-middle text-sm text-white/70">修行</span>
        </Link>
        <div className="flex items-center gap-4 text-sm">
          <Link href="/leaderboard" className="font-semibold hover:underline">Leaderboard</Link>
        {data?.user && (
          <div className="flex items-center gap-4 text-sm">
            <Link href="/learn" className="font-semibold text-brand-yellow hover:underline">AI Tutor</Link>
            <Link href="/game" className="font-semibold hover:underline">Game</Link>
            <Link href="/feedback" className="font-semibold text-brand-yellow hover:underline">Feedback</Link>
            <span className="hidden opacity-90 md:inline">{data.user.email}</span>
            <button
              onClick={() => signOut({ callbackUrl: "/" })}
              className="retro-btn bg-white px-3 py-1.5 text-xs text-ink"
            >
              Sign out
            </button>
          </div>
        )}
        </div>
      </div>
      <div className="h-1 w-full bg-gradient-to-r from-brand-blue via-brand-yellow to-brand-red" />
    </header>
  );
}
