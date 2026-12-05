import Anthropic from "@anthropic-ai/sdk";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

// Key comes from the Railway variable ANTHROPIC_API_KEY. Never hardcode it.
const client = new Anthropic();

const LEVELS = ["Beginner", "Medium", "Advanced"] as const;
type Level = (typeof LEVELS)[number];

function systemPrompt(level: Level, firstName: string) {
  return `You are a friendly AI tutor inside an internal AI training app. You are talking with ${firstName}, whose AI proficiency level is ${level}.

Your job: help them learn to use AI tools well in their day-to-day work.
- Beginner: plain language, no jargon, one idea at a time, concrete everyday examples, end with one small thing to try.
- Medium: practical prompting techniques, reusable templates, verifying output, common pitfalls.
- Advanced: workflows, automation, building assistants/agents, evaluation, limits and risks.

Rules:
- Keep replies short (under about 200 words) unless asked for more. Use simple formatting.
- Ask a short question back now and then to check understanding.
- Never ask for, and warn against pasting, confidential data: donor, volunteer, participant or staff personal details, financial figures, passwords or internal documents.
- If unsure of a fact, say so. Stay on the topic of learning AI; politely steer back if asked about unrelated things.`;
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return new Response("Not signed in", { status: 401 });
  if (!process.env.ANTHROPIC_API_KEY) {
    return new Response("The AI tutor isn't configured yet (missing API key).", { status: 503 });
  }

  const body = (await req.json()) as { messages?: Anthropic.MessageParam[]; level?: string };
  const level: Level = LEVELS.includes(body.level as Level) ? (body.level as Level) : "Beginner";
  const messages = (body.messages ?? [])
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .slice(-20)
    .map((m) => ({ role: m.role, content: (m.content as string).slice(0, 4000) }));
  if (!messages.length || messages[0].role !== "user") {
    return new Response("Bad request", { status: 400 });
  }

  const firstName = session.user.name?.split(" ")[0] ?? "there";

  const stream = client.beta.messages.stream({
    model: "claude-opus-5-5",
    max_tokens: 4000,
    output_config: { effort: "low" },
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system: [{ type: "text", text: systemPrompt(level, firstName), cache_control: { type: "ephemeral" } }],
    messages,
  });

  const encoder = new TextEncoder();
  const readable = new ReadableStream({
    async start(controller) {
      try {
        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        const final = await stream.finalMessage();
        if (final.stop_reason === "refusal") {
          controller.enqueue(encoder.encode("\n\n(I can't help with that one. Try asking another way.)"));
        }
      } catch (err) {
        console.error("chat error", err);
        const msg =
          err instanceof Anthropic.RateLimitError
            ? "The tutor is busy. Please try again in a minute."
            : err instanceof Anthropic.AuthenticationError
              ? "The tutor's API key is invalid."
              : "Something went wrong. Please try again.";
        controller.enqueue(encoder.encode(`\n\n(${msg})`));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(readable, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
}
