"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

type Msg = { role: "user" | "assistant"; content: string };

const readLevel = () => {
  try {
    return (JSON.parse(localStorage.getItem("aiQuizResult") ?? "null")?.level as string) ?? "Beginner";
  } catch {
    return "Beginner";
  }
};

const STARTERS: Record<string, string[]> = {
  Beginner: ["What is AI, in simple words?", "How do I write my first good prompt?", "Is it safe to put work info into AI?"],
  Medium: ["Give me a prompt template for summarising a long email", "How do I check if AI made something up?", "What tasks should I not use AI for?"],
  Advanced: ["How would I build a simple AI assistant for my team?", "How do I evaluate AI output quality at scale?", "Explain agents vs simple prompts"],
};

// Minimal, safe formatting: **bold** only (no HTML injection).
function Formatted({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
        part.startsWith("**") && part.endsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong> : <span key={i}>{part}</span>,
      )}
    </>
  );
}

export default function Chat({ firstName }: { firstName: string }) {
  const level = useSyncExternalStore(() => () => {}, readLevel, () => "Beginner");
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || busy) return;
    const next: Msg[] = [...messages, { role: "user", content }];
    setMessages([...next, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next, level }),
      });
      if (!res.ok || !res.body) {
        const err = await res.text();
        setMessages([...next, { role: "assistant", content: err || "Something went wrong." }]);
        return;
      }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let acc = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += dec.decode(value, { stream: true });
        setMessages([...next, { role: "assistant", content: acc }]);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="retro-card mx-auto flex h-[75vh] max-w-3xl flex-col overflow-hidden">
      <div className="retro-sky flex items-center justify-between px-6 py-4 text-white">
        <div>
          <h1 className="font-serif text-2xl font-bold text-brand-yellow">AI Dojo · 道場</h1>
          <p className="text-sm text-white/80">Your AI tutor. Level: <b>{level}</b></p>
        </div>
      </div>
      <div className="flex-1 space-y-4 overflow-y-auto p-6">
        {messages.length === 0 && (
          <div className="space-y-3">
            <p>Hi {firstName}! Ask me anything about using AI. Some ideas:</p>
            <div className="flex flex-wrap gap-2">
              {(STARTERS[level] ?? STARTERS.Beginner).map((s) => (
                <button key={s} onClick={() => send(s)} className="rounded-md border-2 border-ink bg-brand-yellow/30 px-3 py-1.5 text-sm hover:bg-brand-yellow/60">
                  {s}
                </button>
              ))}
            </div>
            <p className="text-xs text-gray-500">Don&apos;t paste personal or confidential information into the chat.</p>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
            <div
              className={`max-w-[85%] whitespace-pre-wrap rounded-md border-2 border-ink px-4 py-2 ${
                m.role === "user" ? "bg-brand-blue text-white" : "bg-white"
              }`}
            >
              {m.content ? <Formatted text={m.content} /> : busy && i === messages.length - 1 ? "…" : ""}
            </div>
          </div>
        ))}
        <div ref={endRef} />
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="flex gap-2 border-t-[3px] border-ink bg-white p-3"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about AI…"
          className="flex-1 rounded-md border-2 border-ink px-3 py-2 outline-none focus:border-brand-purple"
        />
        <button disabled={busy} className="retro-btn bg-brand-red py-2 text-white disabled:opacity-50">
          Send
        </button>
      </form>
    </section>
  );
}
