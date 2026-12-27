import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { poolFor } from "@/content/game/subjects";
import { Bar, FinishCard, Hearts, Panel, T, pick, pts, shuffle, sfx, useOnce, type GameProps } from "./common";

const COLORS = ["#f43f5e", "#0ea5e9", "#f59e0b", "#8b5cf6"];
const prep = (c: HTMLCanvasElement | null, w: number, h: number) => {
  if (!c) return null;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  c.width = w * dpr; c.height = h * dpr;
  const ctx = c.getContext("2d")!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
};
const rr = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };

/* ============================================================
   SNAKE (canvas) — makan bola jawaban yang benar
   ============================================================ */
const N = 15, CELL = 28, SZ = N * CELL;
type P = { x: number; y: number };
type Food = P & { k: number };
type Part = { x: number; y: number; vx: number; vy: number; life: number; color: string; text?: string };
const DIR: Record<string, P> = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
const eq = (a: P, b: P) => a.x === b.x && a.y === b.y;

export function UlarPoki({ cfg, onFinish, onExit }: GameProps) {
  const qs = useMemo(() => pick(poolFor(cfg.subject, cfg.topic, cfg.diff).pool, 14), [cfg]);
  const ref = useRef<HTMLCanvasElement>(null);
  const touch = useRef<P | null>(null);
  const base = cfg.diff === 3 ? 135 : cfg.diff === 2 ? 165 : 200;
  const g = useRef({
    snake: [{ x: 7, y: 8 }, { x: 6, y: 8 }, { x: 5, y: 8 }] as P[], dir: "right", nd: "right", foods: [] as Food[], qi: 0, lives: 3, correct: 0,
    acc: 0, parts: [] as Part[], shake: 0, over: false, msg: "Geser atau pakai tombol panah untuk mengarahkan ular.",
  });
  const [hud, setHud] = useState({ qi: 0, lives: 3, correct: 0, len: 3, msg: g.current.msg });
  const [finished, setFinished] = useState(false);
  const points = pts(g.current.correct * 9 + g.current.snake.length, cfg);
  useOnce(finished, () => onFinish({ correct: g.current.correct, total: g.current.qi, points: pts(g.current.correct * 9 + g.current.snake.length, cfg) }));

  const sync = () => { const s = g.current; setHud({ qi: s.qi, lives: s.lives, correct: s.correct, len: s.snake.length, msg: s.msg }); };
  const spawn = () => {
    const s = g.current; const used: P[] = [...s.snake]; const out: Food[] = [];
    for (let k = 0; k < 4; k++) {
      let p: P; let t = 0;
      do { p = { x: Math.floor(Math.random() * N), y: Math.floor(Math.random() * N) }; t++; }
      while (t < 300 && (used.some((u) => eq(u, p)) || Math.abs(p.x - s.snake[0].x) + Math.abs(p.y - s.snake[0].y) < 3));
      used.push(p); out.push({ ...p, k });
    }
    s.foods = out;
  };
  const burst = (x: number, y: number, color: string, text?: string) => {
    const s = g.current;
    for (let i = 0; i < 14; i++) { const a = Math.random() * 6.28; s.parts.push({ x: x * CELL + CELL / 2, y: y * CELL + CELL / 2, vx: Math.cos(a) * (40 + Math.random() * 90), vy: Math.sin(a) * (40 + Math.random() * 90), life: 0.6, color }); }
    if (text) s.parts.push({ x: x * CELL + CELL / 2, y: y * CELL, vx: 0, vy: -50, life: 0.9, color, text });
  };
  const turn = (name: string) => { const s = g.current; const a = DIR[name], b = DIR[s.dir]; if (!(a.x + b.x === 0 && a.y + b.y === 0)) s.nd = name; };
  const step = () => {
    const s = g.current; const d = DIR[s.nd]; s.dir = s.nd;
    const head = { x: s.snake[0].x + d.x, y: s.snake[0].y + d.y };
    const crash = head.x < 0 || head.y < 0 || head.x >= N || head.y >= N || s.snake.slice(0, -1).some((p) => eq(p, head));
    if (crash) {
      s.lives--; s.shake = 0.35; sfx.bad(); s.msg = "Menabrak! Nyawa berkurang.";
      burst(Math.min(N - 1, Math.max(0, s.snake[0].x)), Math.min(N - 1, Math.max(0, s.snake[0].y)), "#ef4444");
      s.snake = [{ x: 7, y: 8 }, { x: 6, y: 8 }, { x: 5, y: 8 }]; s.dir = s.nd = "right"; spawn(); sync(); return;
    }
    const food = s.foods.find((f) => eq(f, head));
    if (!food) { s.snake = [head, ...s.snake.slice(0, -1)]; return; }
    if (food.k === qs[s.qi].a) {
      s.snake = [head, ...s.snake]; s.correct++; s.qi++; sfx.good(); s.msg = "Benar! Ular makin panjang 🐍";
      burst(head.x, head.y, "#22c55e", "+9");
      if (s.qi >= qs.length) s.over = true; else spawn();
    } else {
      s.snake = [head, ...s.snake.slice(0, -1)]; s.lives--; s.shake = 0.35; sfx.bad(); s.msg = "Salah! Baca soalnya lagi.";
      burst(head.x, head.y, "#ef4444", "✘"); spawn();
    }
    sync();
  };

  useEffect(() => {
    spawn(); sync();
    const key = (e: KeyboardEvent) => { const m: Record<string, string> = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", w: "up", s: "down", a: "left", d: "right" }; const n = m[e.key]; if (n) { e.preventDefault(); turn(n); } };
    window.addEventListener("keydown", key);
    let raf = 0; let last = performance.now();
    const loop = (now: number) => {
      const s = g.current; const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!s.over && s.lives > 0) { s.acc += dt * 1000; const ms = Math.max(85, base - s.correct * 6); while (s.acc >= ms && !s.over && s.lives > 0) { s.acc -= ms; step(); } }
      else if (!finished) { s.over = true; setFinished(true); }
      draw(now / 1000, dt);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("keydown", key); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const draw = (t: number, dt: number) => {
    const ctx = prep(ref.current, SZ, SZ); if (!ctx) return;
    const s = g.current;
    ctx.save();
    if (s.shake > 0) { s.shake -= dt; ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8); }
    const grad = ctx.createLinearGradient(0, 0, SZ, SZ); grad.addColorStop(0, "#14532d"); grad.addColorStop(1, "#064e3b");
    ctx.fillStyle = grad; ctx.fillRect(0, 0, SZ, SZ);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if ((x + y) % 2) { ctx.fillStyle = "rgba(255,255,255,0.045)"; ctx.fillRect(x * CELL, y * CELL, CELL, CELL); }
    for (const f of s.foods) {
      const pulse = 1 + Math.sin(t * 6 + f.k) * 0.08;
      const cx = f.x * CELL + CELL / 2, cy = f.y * CELL + CELL / 2;
      ctx.shadowColor = COLORS[f.k]; ctx.shadowBlur = 14; ctx.fillStyle = COLORS[f.k];
      ctx.beginPath(); ctx.arc(cx, cy, CELL * 0.46 * pulse, 0, 6.28); ctx.fill(); ctx.shadowBlur = 0;
      ctx.fillStyle = "#fff"; ctx.font = "bold 15px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("ABCD"[f.k], cx, cy + 1);
    }
    const n = s.snake.length;
    for (let i = n - 1; i >= 0; i--) {
      const p = s.snake[i]; const cx = p.x * CELL + CELL / 2, cy = p.y * CELL + CELL / 2;
      const k = 1 - i / (n + 2);
      ctx.fillStyle = i === 0 ? "#bef264" : `hsl(${95 + 20 * (1 - k)}, 70%, ${38 + 22 * k}%)`;
      ctx.beginPath(); ctx.arc(cx, cy, CELL * (i === 0 ? 0.5 : 0.42 + 0.06 * k), 0, 6.28); ctx.fill();
    }
    const h = s.snake[0]; const d = DIR[s.dir]; const hx = h.x * CELL + CELL / 2, hy = h.y * CELL + CELL / 2;
    for (const side of [-1, 1]) {
      const ex = hx + d.x * 5 - d.y * 6 * side, ey = hy + d.y * 5 + d.x * 6 * side;
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(ex, ey, 4, 0, 6.28); ctx.fill();
      ctx.fillStyle = "#111"; ctx.beginPath(); ctx.arc(ex + d.x * 1.5, ey + d.y * 1.5, 2, 0, 6.28); ctx.fill();
    }
    s.parts = s.parts.filter((p) => (p.life -= dt) > 0);
    for (const p of s.parts) {
      p.x += p.vx * dt; p.y += p.vy * dt; ctx.globalAlpha = Math.max(0, p.life);
      if (p.text) { ctx.fillStyle = p.color; ctx.font = "bold 18px sans-serif"; ctx.textAlign = "center"; ctx.fillText(p.text, p.x, p.y); }
      else { ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, 6.28); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  };

  if (finished) return <FinishCard title={g.current.lives <= 0 ? "Permainan berakhir" : "Semua soal terjawab!"} emoji="🐍" points={points} lines={[`${g.current.correct} jawaban benar`, `Panjang ular: ${g.current.snake.length}`]} onDone={onExit} />;
  const q = qs[Math.min(hud.qi, qs.length - 1)];
  return (
    <div className="grid gap-3">
      <Panel className="space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold"><span>Soal {Math.min(hud.qi + 1, qs.length)}/{qs.length}</span><Hearts lives={hud.lives} /><span>🐍 {hud.len}</span></div>
        <p className="font-display text-base font-bold leading-snug"><T s={q.q} /></p>
        <div className="grid grid-cols-2 gap-1.5">
          {q.o.map((o, k) => <div key={k} className="flex items-center gap-2 rounded-xl bg-muted/50 px-2 py-1.5 text-xs font-semibold"><span className="grid size-6 shrink-0 place-items-center rounded-full font-display text-white" style={{ background: COLORS[k] }}>{"ABCD"[k]}</span><T s={o} /></div>)}
        </div>
      </Panel>
      <canvas ref={ref} style={{ width: "100%", maxWidth: 420, aspectRatio: "1 / 1" }} className="mx-auto touch-none select-none rounded-2xl border-4 border-emerald-900 shadow-xl"
        onPointerDown={(e) => { touch.current = { x: e.clientX, y: e.clientY }; }}
        onPointerUp={(e) => { const s = touch.current; if (!s) return; const dx = e.clientX - s.x, dy = e.clientY - s.y; if (Math.max(Math.abs(dx), Math.abs(dy)) > 18) turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up")); }} />
      <div className="text-center text-xs text-muted-foreground">{hud.msg}</div>
      <div className="mx-auto grid w-44 grid-cols-3 gap-1">
        <span /><Button variant="outline" aria-label="Atas" onClick={() => turn("up")}>▲</Button><span />
        <Button variant="outline" aria-label="Kiri" onClick={() => turn("left")}>◀</Button><Button variant="outline" aria-label="Bawah" onClick={() => turn("down")}>▼</Button><Button variant="outline" aria-label="Kanan" onClick={() => turn("right")}>▶</Button>
      </div>
    </div>
  );
}

/* ============================================================
   BALAPAN (canvas) — pilih jalur dengan jawaban benar, hindari rintangan
   ============================================================ */
const W = 360, H = 540, LANE = [60, 180, 300], PY = 440;
type Obj = { kind: "obs" | "gate" | "star"; y: number; lane: number; lanes?: number[]; done?: boolean };
type RQ = { q: string; opts: string[]; right: number };

export function BalapPoki({ cfg, onFinish, onExit }: GameProps) {
  const total = 10;
  const qs = useMemo<RQ[]>(() => pick(poolFor(cfg.subject, cfg.topic, cfg.diff).pool, total).map((r) => {
    const wrongs = shuffle(r.o.map((_, i) => i).filter((i) => i !== r.a)).slice(0, 2);
    const opts = shuffle([r.a, ...wrongs]);
    return { q: r.q, opts: opts.map((i) => r.o[i]), right: opts.indexOf(r.a) };
  }), [cfg]);
  const ref = useRef<HTMLCanvasElement>(null);
  const g = useRef({ x: LANE[1], lane: 1, qi: 0, lives: 3, correct: 0, stars: 0, objs: [] as Obj[], travel: 0, nextAt: 260, toGate: 3, gateOut: false, inv: 0, shake: 0, off: 0, over: false, flash: "" as "" | "ok" | "bad", flashT: 0 });
  const [hud, setHud] = useState({ qi: 0, lives: 3, correct: 0, stars: 0 });
  const [finished, setFinished] = useState(false);
  const calc = () => pts(g.current.correct * 9 + g.current.stars * 2, cfg);
  useOnce(finished, () => onFinish({ correct: g.current.correct, total: g.current.qi, points: calc() }));
  const sync = () => { const s = g.current; setHud({ qi: s.qi, lives: s.lives, correct: s.correct, stars: s.stars }); };
  const move = (d: number) => { const s = g.current; s.lane = Math.max(0, Math.min(2, s.lane + d)); sfx.tick(); };

  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === "ArrowLeft" || e.key === "a") { e.preventDefault(); move(-1); } if (e.key === "ArrowRight" || e.key === "d") { e.preventDefault(); move(1); } };
    window.addEventListener("keydown", key);
    let raf = 0; let last = performance.now();
    const loop = (now: number) => {
      const s = g.current; const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!s.over) update(dt); else if (!finished) setFinished(true);
      draw(dt);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("keydown", key); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const update = (dt: number) => {
    const s = g.current;
    const v = Math.min(430, (cfg.diff === 3 ? 270 : cfg.diff === 2 ? 235 : 200) + s.correct * 14);
    s.x += (LANE[s.lane] - s.x) * Math.min(1, dt * 14);
    s.off = (s.off + v * dt) % 60; s.travel += v * dt; s.inv = Math.max(0, s.inv - dt); s.shake = Math.max(0, s.shake - dt); s.flashT = Math.max(0, s.flashT - dt);
    if (s.travel >= s.nextAt && !s.gateOut && s.qi < total) {
      s.nextAt += 250 + Math.random() * 90;
      if (s.toGate <= 0) { s.objs.push({ kind: "gate", y: -90, lane: 0 }); s.gateOut = true; s.toGate = 3; }
      else {
        s.toGate--;
        const lanes = shuffle([0, 1, 2]); const n = Math.random() < 0.35 ? 2 : 1;
        for (let i = 0; i < n; i++) s.objs.push({ kind: "obs", y: -50, lane: lanes[i] });
        if (Math.random() < 0.5) s.objs.push({ kind: "star", y: -50, lane: lanes[2] });
      }
    }
    for (const o of s.objs) {
      o.y += v * dt;
      if (o.done) continue;
      const near = Math.abs(s.x - LANE[o.lane]) < 46;
      if (o.kind === "obs" && near && o.y > PY - 46 && o.y < PY + 40 && s.inv <= 0) { o.done = true; s.lives--; s.inv = 1.3; s.shake = 0.35; sfx.bad(); sync(); }
      if (o.kind === "star" && near && o.y > PY - 40 && o.y < PY + 40) { o.done = true; s.stars++; sfx.tick(); sync(); }
      if (o.kind === "gate" && o.y > PY - 20) {
        o.done = true; s.gateOut = false;
        const ok = Math.round((s.x - 60) / 120) === qs[s.qi].right;
        if (ok) { s.correct++; sfx.good(); s.flash = "ok"; } else { s.lives--; s.inv = 1.3; s.shake = 0.4; sfx.bad(); s.flash = "bad"; }
        s.flashT = 0.5; s.qi++; sync();
        if (s.qi >= total) s.over = true;
      }
    }
    s.objs = s.objs.filter((o) => o.y < H + 100);
    if (s.lives <= 0) s.over = true;
  };

  const draw = (dt: number) => {
    void dt;
    const ctx = prep(ref.current, W, H); if (!ctx) return;
    const s = g.current;
    ctx.save();
    if (s.shake > 0) ctx.translate((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9);
    ctx.fillStyle = "#166534"; ctx.fillRect(-10, -10, W + 20, H + 20);
    for (let y = -60; y < H + 60; y += 60) { ctx.fillStyle = "#15803d"; ctx.fillRect(-10, y + s.off, 14, 30); ctx.fillRect(W - 4, y + s.off, 14, 30); }
    ctx.fillStyle = "#374151"; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#e5e7eb"; ctx.fillRect(0, 0, 6, H); ctx.fillRect(W - 6, 0, 6, H);
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    for (const lx of [120, 240]) for (let y = -60; y < H + 60; y += 60) ctx.fillRect(lx - 2, y + s.off, 4, 32);
    for (const o of s.objs) {
      if (o.kind === "gate") {
        const q = qs[Math.min(s.qi, total - 1)];
        for (let i = 0; i < 3; i++) {
          ctx.fillStyle = COLORS[i]; ctx.globalAlpha = 0.92; rr(ctx, i * 120 + 8, o.y - 34, 104, 68, 12); ctx.fill(); ctx.globalAlpha = 1;
          ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = "bold 22px sans-serif"; ctx.fillText(String(i + 1), i * 120 + 60, o.y - 14);
          ctx.font = "bold 11px sans-serif";
          const txt = q.opts[i]; ctx.fillText(txt.length > 18 ? txt.slice(0, 17) + "…" : txt, i * 120 + 60, o.y + 14);
        }
      } else if (!o.done) {
        ctx.font = "34px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(o.kind === "obs" ? "🚧" : "⭐", LANE[o.lane], o.y);
      }
    }
    if (s.inv <= 0 || Math.floor(s.inv * 10) % 2) {
      const x = s.x, y = PY;
      ctx.fillStyle = "#111"; rr(ctx, x - 25, y - 26, 10, 18, 3); ctx.fill(); rr(ctx, x + 15, y - 26, 10, 18, 3); ctx.fill(); rr(ctx, x - 25, y + 14, 10, 18, 3); ctx.fill(); rr(ctx, x + 15, y + 14, 10, 18, 3); ctx.fill();
      ctx.fillStyle = "#ef4444"; rr(ctx, x - 19, y - 40, 38, 80, 12); ctx.fill();
      ctx.fillStyle = "#fecaca"; rr(ctx, x - 15, y - 18, 30, 20, 6); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.fillRect(x - 3, y - 40, 6, 80);
      ctx.fillStyle = "#fde047"; ctx.fillRect(x - 15, y - 38, 8, 5); ctx.fillRect(x + 7, y - 38, 8, 5);
    }
    if (s.flashT > 0) { ctx.fillStyle = s.flash === "ok" ? "rgba(34,197,94,0.25)" : "rgba(239,68,68,0.3)"; ctx.fillRect(0, 0, W, H); }
    ctx.restore();
  };

  if (finished) return <FinishCard title={g.current.lives <= 0 ? "Mobil mogok!" : "Finis! 🏁"} emoji="🏎️" points={calc()} lines={[`${g.current.correct}/${total} gerbang benar`, `${g.current.stars} bintang terkumpul`]} onDone={onExit} />;
  const q = qs[Math.min(hud.qi, total - 1)];
  return (
    <div className="grid gap-3">
      <Panel className="space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold"><span>Gerbang {Math.min(hud.qi + 1, total)}/{total}</span><Hearts lives={hud.lives} /><span>⭐ {hud.stars}</span></div>
        <Bar value={hud.qi} max={total} className="bg-rose-500" />
        <p className="font-display text-base font-bold leading-snug"><T s={q.q} /></p>
        <div className="grid gap-1">
          {q.opts.map((o, i) => <div key={i} className="flex items-center gap-2 rounded-xl bg-muted/50 px-2 py-1.5 text-xs font-semibold"><span className="grid size-6 shrink-0 place-items-center rounded-full font-display text-white" style={{ background: COLORS[i] }}>{i + 1}</span><T s={o} /></div>)}
        </div>
      </Panel>
      <canvas ref={ref} style={{ width: "100%", maxWidth: 360, aspectRatio: `${W} / ${H}` }} className="mx-auto touch-none select-none rounded-2xl border-4 border-slate-700 shadow-xl"
        onPointerDown={(e) => { const r = e.currentTarget.getBoundingClientRect(); move(e.clientX - r.left < r.width / 2 ? -1 : 1); }} />
      <div className="mx-auto flex gap-3"><Button variant="outline" size="lg" onClick={() => move(-1)}><ArrowLeft className="size-5" /> Kiri</Button><Button variant="outline" size="lg" onClick={() => move(1)}>Kanan <ArrowRight className="size-5" /></Button></div>
      <p className="text-center text-xs text-muted-foreground">Ketuk sisi kiri/kanan layar untuk pindah jalur. Lewati gerbang berisi jawaban benar, hindari 🚧, kumpulkan ⭐.</p>
    </div>
  );
}

/* ============================================================
   SUSUN KATA (roda huruf) — geser melewati huruf untuk merangkai kata
   ============================================================ */
export function SusunKata({ cfg, onFinish, onExit }: GameProps) {
  const words = useMemo(() => {
    const src = cfg.subject.words.filter((w) => /^[A-Z]{4,8}$/.test(w.word));
    const byTopic = cfg.topic !== "all" ? src.filter((w) => w.t === cfg.topic) : src;
    const pool = byTopic.length >= 6 ? byTopic : src;
    return shuffle(pool).slice(0, 8).sort((a, b) => a.word.length - b.word.length);
  }, [cfg]);
  const [wi, setWi] = useState(0);
  const [sel, setSel] = useState<number[]>([]);
  const [fails, setFails] = useState(0);
  const [hint, setHint] = useState(0);
  const [score, setScore] = useState(0);
  const [solved, setSolved] = useState(0);
  const [note, setNote] = useState<"" | "ok" | "bad">("");
  const [shuffleKey, setShuffleKey] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const done = wi >= words.length;
  const points = pts(score, cfg);
  useOnce(done, () => onFinish({ correct: solved, total: words.length, points }));
  const w = words[wi];
  const letters = useMemo(() => { if (!w) return []; let l = shuffle(w.word.split("")); if (l.join("") === w.word) l = shuffle(l); return l; }, [w, shuffleKey]);
  if (done) return <FinishCard title="Selesai!" emoji="🔠" points={points} lines={[`${solved}/${words.length} kata terjawab`]} onDone={onExit} />;

  const next = (ok: boolean) => {
    if (ok) { setSolved((n) => n + 1); setScore((n) => n + Math.max(6, 16 - fails * 3 - hint * 3)); sfx.good(); } else sfx.bad();
    setNote(ok ? "ok" : "bad");
    setTimeout(() => { setNote(""); setSel([]); setFails(0); setHint(0); setWi((n) => n + 1); }, ok ? 700 : 1500);
  };
  const submit = (idx: number[]) => {
    if (idx.length < 2) { setSel([]); return; }
    const guess = idx.map((i) => letters[i]).join("");
    if (guess === w.word) { next(true); return; }
    sfx.bad(); setNote("bad");
    setTimeout(() => { setNote(""); setSel([]); }, 450);
    const nf = fails + 1;
    setFails(nf);
    if (nf >= 3) setTimeout(() => next(false), 480);
  };
  const at = (e: React.PointerEvent) => { const el = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-i]") as HTMLElement | null; return el ? Number(el.dataset.i) : null; };
  const add = (i: number | null, cur: number[]) => { if (i === null || cur.includes(i)) return cur; sfx.tick(); return [...cur, i]; };
  const R = 42; // persen jari-jari roda
  const pos = (i: number) => { const a = (i / letters.length) * 6.283 - 1.5708; return { x: 50 + R * Math.cos(a), y: 50 + R * Math.sin(a) }; };
  const typed = sel.map((i) => letters[i]).join("");

  return (
    <div className="grid gap-3">
      <Panel className="flex justify-between py-2 text-sm font-semibold"><span>Kata {wi + 1}/{words.length}</span><span>Skor {score}</span><span>{"❤️".repeat(Math.max(0, 3 - fails))}</span></Panel>
      <Panel className="text-center">
        <p className="font-display text-base font-bold">💡 {w.hint}</p>
        <div className="mt-3 flex flex-wrap justify-center gap-1.5">
          {w.word.split("").map((c, n) => {
            const shown = note === "bad" && fails >= 3 ? c : note === "ok" ? c : typed[n] ?? (n < hint ? c : "");
            return <span key={n} className={cn("grid size-10 place-items-center rounded-lg border-2 font-display text-lg font-bold transition", shown ? (note === "ok" ? "border-emerald-500 bg-emerald-500 text-white" : note === "bad" && !typed[n] ? "border-amber-400 bg-amber-400/20" : "border-primary bg-primary/10") : "border-dashed border-border", note === "bad" && typed && "animate-pulse")}>{shown}</span>;
          })}
        </div>
      </Panel>
      <div ref={box} className="relative mx-auto aspect-square w-full max-w-xs touch-none select-none rounded-full bg-gradient-to-br from-indigo-500/20 to-fuchsia-500/20 ring-4 ring-indigo-400/30"
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); dragging.current = true; setSel((c) => add(at(e), c)); }}
        onPointerMove={(e) => { if (dragging.current) setSel((c) => add(at(e), c)); }}
        onPointerUp={() => { dragging.current = false; submit(sel); }}>
        <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0">
          <polyline fill="none" stroke="#6366f1" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.7" points={sel.map((i) => { const p = pos(i); return `${p.x},${p.y}`; }).join(" ")} />
        </svg>
        {letters.map((l, i) => {
          const p = pos(i); const on = sel.includes(i);
          return <div key={i} data-i={i} style={{ left: `${p.x}%`, top: `${p.y}%` }} className={cn("absolute grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-b-4 font-display text-2xl font-bold shadow-md transition", on ? "scale-110 border-indigo-700 bg-indigo-500 text-white" : "border-slate-300 bg-white text-slate-800 dark:border-slate-600 dark:bg-slate-700 dark:text-white")}>{l}</div>;
        })}
        <button type="button" onPointerDown={(e) => e.stopPropagation()} onClick={() => { setSel([]); setShuffleKey((k) => k + 1); }} className="absolute left-1/2 top-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/80 text-xl shadow dark:bg-slate-800/80" aria-label="Acak huruf">🔀</button>
      </div>
      <div className="flex justify-center gap-2">
        <Button size="sm" variant="outline" disabled={!sel.length} onClick={() => setSel((s) => s.slice(0, -1))}>⌫ Hapus</Button>
        <Button size="sm" variant="outline" disabled={hint >= 2} onClick={() => setHint((h) => h + 1)}>💡 Bantuan ({2 - hint})</Button>
        <Button size="sm" variant="outline" onClick={() => next(false)}>Lewati</Button>
      </div>
      <p className="text-center text-xs text-muted-foreground">Geser jari melewati huruf-huruf secara berurutan, lalu lepas. Tiga kali salah akan menampilkan jawaban.</p>
    </div>
  );
}

/* ============================================================
   FLASHCARD — geser kanan = tahu, geser kiri = belum
   ============================================================ */
export function Flashcard({ cfg, onFinish, onExit }: GameProps) {
  const deck = useMemo(() => {
    const all = cfg.subject.cards;
    let pool = cfg.topic !== "all" ? all.filter((c) => c.t === cfg.topic) : all;
    if (cfg.diff) pool = pool.filter((c) => c.d === cfg.diff);
    if (pool.length < 6) pool = cfg.topic !== "all" ? all.filter((c) => c.t === cfg.topic) : all;
    if (pool.length < 4) pool = all;
    return shuffle(pool).slice(0, 14);
  }, [cfg]);
  const [queue, setQueue] = useState(deck);
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const [dx, setDx] = useState(0);
  const [known, setKnown] = useState(0);
  const [again, setAgain] = useState(0);
  const start = useRef<number | null>(null);
  const moved = useRef(false);
  const done = i >= queue.length;
  const points = pts(known * 5 + 8, cfg);
  useOnce(done, () => onFinish({ correct: known, total: deck.length, points }));
  if (done) return <FinishCard title="Kartu selesai!" emoji="🗂️" points={points} lines={[`${known} kartu sudah kamu kuasai`, again ? `${again} kartu diulang` : "Tanpa pengulangan, hebat!"]} onDone={onExit} />;
  const c = queue[i];
  const decide = (yes: boolean) => {
    if (yes) { setKnown((n) => n + 1); sfx.good(); } else { setAgain((n) => n + 1); sfx.bad(); if (!queue.slice(i + 1).includes(c) && queue.filter((x) => x === c).length < 2) setQueue((q) => [...q, c]); }
    setFlip(false); setDx(0); setI((n) => n + 1);
  };
  return (
    <div className="grid gap-3">
      <Panel className="space-y-2 py-3"><div className="flex justify-between text-sm font-semibold"><span>Kartu {i + 1}/{queue.length}</span><span>✅ {known} · 🔁 {again}</span></div><Bar value={i} max={queue.length} className="bg-sky-500" /></Panel>
      <div className="relative mx-auto h-72 w-full max-w-sm touch-none select-none">
        <div className="absolute inset-x-3 top-3 h-full rounded-3xl bg-muted/70" /><div className="absolute inset-x-1.5 top-1.5 h-full rounded-3xl bg-muted" />
        <div className="absolute inset-0 cursor-grab [perspective:900px]"
          style={{ transform: `translateX(${dx}px) rotate(${dx / 14}deg)`, transition: start.current === null ? "transform .25s" : "none" }}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); start.current = e.clientX; moved.current = false; }}
          onPointerMove={(e) => { if (start.current === null) return; const d = e.clientX - start.current; if (Math.abs(d) > 6) moved.current = true; setDx(d); }}
          onPointerUp={() => { const d = dx; start.current = null; if (d > 90) decide(true); else if (d < -90) decide(false); else { setDx(0); if (!moved.current) setFlip((f) => !f); } }}>
          <div className="relative h-full w-full transition-transform duration-500 [transform-style:preserve-3d]" style={{ transform: flip ? "rotateY(180deg)" : "none" }}>
            <div className="absolute inset-0 grid place-items-center rounded-3xl border-4 border-indigo-400 bg-gradient-to-br from-indigo-50 to-white p-5 text-center shadow-xl [backface-visibility:hidden] dark:from-indigo-950 dark:to-slate-900">
              <div><div className="mb-2 text-xs font-bold uppercase tracking-wider text-indigo-500">{cfg.subject.cards.length ? (cfg.subject.id === "bindo" ? c.t : "istilah") : ""}</div><div className="font-display text-2xl font-bold leading-snug"><T s={c.f} /></div><div className="mt-4 text-xs text-muted-foreground">Ketuk untuk membalik</div></div>
            </div>
            <div className="absolute inset-0 grid place-items-center rounded-3xl border-4 border-emerald-400 bg-gradient-to-br from-emerald-50 to-white p-5 text-center shadow-xl [backface-visibility:hidden] [transform:rotateY(180deg)] dark:from-emerald-950 dark:to-slate-900">
              <div className="font-display text-xl font-bold leading-snug"><T s={c.b} /></div>
            </div>
          </div>
          {dx > 30 && <div className="absolute left-4 top-4 rounded-lg border-2 border-emerald-500 px-2 py-0.5 font-display font-bold text-emerald-500">TAHU</div>}
          {dx < -30 && <div className="absolute right-4 top-4 rounded-lg border-2 border-rose-500 px-2 py-0.5 font-display font-bold text-rose-500">BELUM</div>}
        </div>
      </div>
      <div className="mx-auto flex gap-4">
        <Button size="lg" variant="outline" className="border-rose-400 text-rose-600" onClick={() => decide(false)}><X className="size-5" /> Belum</Button>
        <Button size="lg" className="bg-emerald-500 text-white hover:bg-emerald-600" onClick={() => decide(true)}><Check className="size-5" /> Tahu</Button>
      </div>
      <p className="text-center text-xs text-muted-foreground">Geser kartu ke kanan jika sudah tahu, ke kiri jika belum. Kartu yang belum dikuasai akan muncul lagi.</p>
    </div>
  );
}
