import { requireUser } from "@/lib/session";

export default async function GamePage() {
  await requireUser();
  return (
    <section className="retro-card flex flex-col items-center gap-4 p-10 text-center">
      <h1 className="anime-title font-serif text-4xl font-bold">Game coming soon</h1>
      <div className="blade" />
      <p className="max-w-md text-gray-600">
        Placeholder. The game will go here once the details are decided.
      </p>
      <div className="mt-4 flex gap-2">
        <span className="h-4 w-4 rounded-full bg-brand-purple" />
        <span className="h-4 w-4 rounded-full bg-brand-blue" />
        <span className="h-4 w-4 rounded-full bg-brand-red" />
        <span className="h-4 w-4 rounded-full bg-brand-yellow" />
      </div>
    </section>
  );
}
