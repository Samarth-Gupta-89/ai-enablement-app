import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import SignInButton from "@/components/SignInButton";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await getServerSession(authOptions);
  const { error } = await searchParams;
  const configured = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

  return (
    <section className="retro-card overflow-hidden">
      <div className="retro-sky relative flex flex-col items-center gap-5 px-6 pb-14 pt-12 text-center">
        {/* rising sun */}
        <div className="absolute left-1/2 top-6 h-40 w-40 -translate-x-1/2 rounded-full bg-brand-red/80 blur-[1px]" />
        <p className="relative font-serif text-lg tracking-[0.4em] text-brand-yellow">第一章 · CHAPTER ONE</p>
        <h1 className="anime-title relative font-serif text-5xl font-extrabold sm:text-6xl">
          Find your AI level
        </h1>
        <div className="blade relative" />
        <p className="relative max-w-xl text-lg text-white/90">
          Five questions. One rank: Beginner, Medium or Advanced. Then a short game to sharpen your skills.
        </p>
      </div>
      <div className="flame-edge -mt-px" />

      <div className="flex flex-col items-center gap-5 px-6 pb-12 pt-6">
        {!configured && (
          <p className="rounded-md border-2 border-brand-yellow bg-brand-yellow/20 px-4 py-2 text-sm font-medium">
            Google sign-in isn&apos;t configured yet (missing client ID or secret on the server).
          </p>
        )}
        {error && (
          <p className="rounded-md border-2 border-brand-red bg-brand-red/10 px-4 py-2 text-sm font-medium text-brand-red">
            {error === "AccessDenied"
              ? "This Google account isn't allowed to sign in. Use your organisation account."
              : "Sign-in failed. Please try again."}
          </p>
        )}
        {session?.user ? (
          <>
            <p>Signed in as <b>{session.user.name ?? session.user.email}</b></p>
            <Link href="/quiz" className="retro-btn bg-brand-purple text-white">
              Begin the trial ⚔
            </Link>
          </>
        ) : (
          <SignInButton />
        )}
      </div>
    </section>
  );
}
