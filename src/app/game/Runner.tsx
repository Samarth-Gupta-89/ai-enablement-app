"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

const W = 800;
const H = 300;
const GROUND = 250;
const GRAVITY = 2200;
const JUMP_V = -820;

type Obstacle = { x: number; w: number; h: number; kind: "block" | "spike" };

export default function Runner() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const state = useRef({
    running: false,
    over: false,
    y: GROUND,
    vy: 0,
    speed: 320,
    score: 0,
    start: 0,
    last: 0,
    spawnIn: 1.2,
    obstacles: [] as Obstacle[],
    tick: 0,
  });
  const [phase, setPhase] = useState<"ready" | "playing" | "over">("ready");
  const [score, setScore] = useState(0);
  const [msg, setMsg] = useState("");

  const jump = useCallback(() => {
    const s = state.current;
    if (!s.running) return;
    if (s.y >= GROUND) s.vy = JUMP_V;
  }, []);

  const start = useCallback(() => {
    Object.assign(state.current, {
      running: true,
      over: false,
      y: GROUND,
      vy: 0,
      speed: 320,
      score: 0,
      start: performance.now(),
      last: performance.now(),
      spawnIn: 1.2,
      obstacles: [],
      tick: 0,
    });
    setMsg("");
    setPhase("playing");
  }, []);

  const submit = useCallback(async (final: number, durationMs: number) => {
    try {
      const res = await fetch("/api/scores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ score: final, durationMs }),
      });
      if (!res.ok) return setMsg("Score not saved.");
      const data = await res.json();
      setMsg(data.saved ? `Saved! Your best: ${data.best}` : data.reason ?? "Score not saved.");
    } catch {
      setMsg("Score not saved.");
    }
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "ArrowUp") {
        e.preventDefault();
        if (state.current.running) jump();
        else start();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [jump, start]);

  useEffect(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    let raf = 0;

    const draw = (now: number) => {
      const s = state.current;
      const dt = Math.min(0.05, (now - s.last) / 1000 || 0);
      s.last = now;

      if (s.running) {
        s.tick += dt;
        s.speed = Math.min(960, 320 + s.tick * 12);
        s.score += dt * 10 * (s.speed / 320);
        s.vy += GRAVITY * dt;
        s.y = Math.min(GROUND, s.y + s.vy * dt);
        if (s.y >= GROUND) s.vy = 0;

        s.spawnIn -= dt;
        if (s.spawnIn <= 0) {
          const kind = Math.random() < 0.5 ? "block" : "spike";
          s.obstacles.push({ x: W + 20, w: kind === "block" ? 26 + Math.random() * 20 : 30, h: kind === "block" ? 30 + Math.random() * 25 : 26, kind });
          s.spawnIn = 0.8 + Math.random() * 1.1 - Math.min(0.4, s.tick / 120);
        }
        for (const o of s.obstacles) o.x -= s.speed * dt;
        s.obstacles = s.obstacles.filter((o) => o.x + o.w > -10);

        // collision (player box 30x36 at x=90)
        const px = 90, pw = 30, ph = 36, py = s.y - ph;
        for (const o of s.obstacles) {
          const oy = GROUND - o.h;
          if (px + pw - 6 > o.x && px + 6 < o.x + o.w && py + ph - 4 > oy) {
            s.running = false;
            s.over = true;
            const final = Math.floor(s.score);
            setScore(final);
            setPhase("over");
            submit(final, now - s.start);
            break;
          }
        }
        if (Math.floor(s.score) % 5 === 0) setScore(Math.floor(s.score));
      }

      // sky
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, "#4c1d95");
      sky.addColorStop(0.6, "#6d28d9");
      sky.addColorStop(1, "#2563eb");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);
      // sun
      ctx.fillStyle = "rgba(220,38,38,0.85)";
      ctx.beginPath();
      ctx.arc(W - 150, 110, 60, 0, Math.PI * 2);
      ctx.fill();
      // scanlines
      ctx.fillStyle = "rgba(255,255,255,0.05)";
      for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 2);
      // ground: checker band
      const off = (s.tick * s.speed) % 24;
      ctx.fillStyle = "#1f1235";
      ctx.fillRect(0, GROUND, W, H - GROUND);
      for (let x = -off; x < W; x += 24) {
        ctx.fillStyle = "#6d28d9";
        ctx.fillRect(x, GROUND, 12, 12);
        ctx.fillRect(x + 12, GROUND + 12, 12, 12);
      }
      ctx.fillStyle = "#facc15";
      ctx.fillRect(0, GROUND - 2, W, 3);

      // obstacles
      for (const o of s.obstacles) {
        const oy = GROUND - o.h;
        if (o.kind === "block") {
          ctx.fillStyle = "#dc2626";
          ctx.fillRect(o.x, oy, o.w, o.h);
          ctx.strokeStyle = "#1f1235";
          ctx.lineWidth = 3;
          ctx.strokeRect(o.x, oy, o.w, o.h);
        } else {
          ctx.fillStyle = "#facc15";
          ctx.beginPath();
          ctx.moveTo(o.x, GROUND);
          ctx.lineTo(o.x + o.w / 2, oy);
          ctx.lineTo(o.x + o.w, GROUND);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = "#1f1235";
          ctx.lineWidth = 3;
          ctx.stroke();
        }
      }

      // player: little runner with headband
      const px = 90, py = s.y - 36;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(px, py, 30, 36);
      ctx.strokeStyle = "#1f1235";
      ctx.lineWidth = 3;
      ctx.strokeRect(px, py, 30, 36);
      ctx.fillStyle = "#dc2626";
      ctx.fillRect(px - 2, py + 6, 34, 6);
      ctx.fillRect(px - 12, py + 6 + Math.sin(s.tick * 20) * 2, 10, 4);
      ctx.fillStyle = "#1f1235";
      ctx.fillRect(px + 20, py + 16, 4, 4);
      const leg = s.running && s.y >= GROUND ? Math.sin(s.tick * 25) * 4 : 0;
      ctx.fillRect(px + 6 + leg, py + 36, 6, 4);
      ctx.fillRect(px + 18 - leg, py + 36, 6, 4);

      // HUD
      ctx.fillStyle = "#facc15";
      ctx.font = "bold 22px 'Times New Roman', serif";
      ctx.textAlign = "right";
      ctx.fillText(String(Math.floor(s.score)).padStart(5, "0"), W - 20, 34);

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [submit]);

  return (
    <section className="retro-card mx-auto max-w-4xl overflow-hidden">
      <div className="flex items-center justify-between px-6 py-4">
        <h1 className="anime-title font-serif text-3xl font-bold">Blade Run · 疾走</h1>
        <Link href="/leaderboard" className="retro-btn bg-brand-yellow py-2 text-ink">Leaderboard</Link>
      </div>
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          onPointerDown={() => (state.current.running ? jump() : start())}
          className="block w-full touch-none select-none border-y-[3px] border-ink"
        />
        {phase !== "playing" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-ink/40 text-white">
            {phase === "over" && <p className="font-serif text-3xl font-bold text-brand-yellow">Score: {score}</p>}
            <button onClick={start} className="retro-btn bg-brand-red text-white">
              {phase === "over" ? "Run again" : "Start"}
            </button>
            {msg && <p className="text-sm">{msg}</p>}
          </div>
        )}
      </div>
      <p className="px-6 py-3 text-sm text-gray-600">Space / ↑ / tap to jump. Dodge the red blocks and yellow spikes. It speeds up the longer you run.</p>
    </section>
  );
}
