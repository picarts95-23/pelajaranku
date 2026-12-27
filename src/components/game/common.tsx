import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Heart, Star, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";
import type { GameSubject, Q } from "@/content/game/subjects";

const AR = /[\u0600-\u06FF]/;
export const ARABIC_FONT = "'Amiri','Noto Naskh Arabic','Traditional Arabic',serif";

export const shuffle = <T,>(a: T[]): T[] => {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
};

/** Teks; otomatis rata kanan & berfont Arab bila isinya huruf Arab. */
export const T = ({ s, className }: { s: string; className?: string }) =>
  AR.test(s) && s.length < 40 && !/[A-Za-z]{3,}/.test(s)
    ? <span dir="rtl" lang="ar" style={{ fontFamily: ARABIC_FONT }} className={cn("text-xl leading-loose", className)}>{s}</span>
    : <span className={className}>{s}</span>;

/** Konfigurasi permainan yang dipilih di menu. */
export type Config = { subject: GameSubject; topic: string; diff: number };

/** Hasil akhir satu permainan, dikirim ke hub untuk dicatat sebagai poin game. */
export type Finish = { correct: number; total: number; points: number; level?: number; stars?: number };
export type GameProps = { cfg: Config; onFinish: (f: Finish) => void; onExit: () => void };
/** Pengali poin menurut tingkat kesulitan yang dipilih. */
export const mult = (diff: number) => (diff === 3 ? 1.5 : diff === 2 ? 1.25 : 1);
export const pts = (base: number, cfg: Config) => Math.max(0, Math.min(150, Math.round(base * mult(cfg.diff))));

export type Ready = { q: string; o: string[]; a: number; d: number };
/** Soal siap main: urutan pilihan diacak, jawaban benar diberi indeks baru. */
export const prepare = (q: Q): Ready => {
  const order = shuffle(q.o.map((_, i) => i));
  return { q: q.q, o: order.map((i) => q.o[i]), a: order.indexOf(q.a), d: q.d };
};
export const pick = (pool: Q[], n: number): Ready[] => {
  const out: Ready[] = [];
  let bag: Q[] = [];
  while (out.length < n) { if (!bag.length) bag = shuffle(pool); out.push(prepare(bag.pop()!)); }
  return out;
};

export function Hearts({ lives, max = 3 }: { lives: number; max?: number }) {
  return <span className="flex gap-0.5" aria-label={`${lives} nyawa`}>{Array.from({ length: max }, (_, n) => <Heart key={n} className={cn("size-5", n < lives ? "fill-rose-500 text-rose-500" : "text-muted-foreground/40")} />)}</span>;
}

export function Stars({ n, size = "size-6" }: { n: number; size?: string }) {
  return <span className="inline-flex gap-0.5">{[1, 2, 3].map((i) => <Star key={i} className={cn(size, i <= n ? "fill-amber-400 text-amber-400" : "text-muted-foreground/40")} />)}</span>;
}

export function Bar({ value, max, className }: { value: number; max: number; className?: string }) {
  return <div className="h-3 overflow-hidden rounded-full bg-muted"><div className={cn("h-full rounded-full transition-all duration-500", className ?? "bg-primary")} style={{ width: `${Math.max(0, Math.min(100, (value / max) * 100))}%` }} /></div>;
}

export function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("rounded-3xl border-2 border-border bg-card p-4 shadow-card-rpg", className)}>{children}</div>;
}

export function Option({ text, state, onClick, disabled, label }: { text: string; state?: "right" | "wrong" | "dim"; onClick: () => void; disabled?: boolean; label?: string }) {
  return (
    <button type="button" disabled={disabled} onClick={onClick}
      className={cn("flex items-center gap-2 rounded-2xl border-2 border-b-4 px-3 py-3 text-left text-sm font-semibold transition active:translate-y-0.5 active:border-b-2",
        state === "right" ? "border-emerald-500 bg-emerald-500/15" : state === "wrong" ? "border-rose-500 bg-rose-500/15" : state === "dim" ? "border-border opacity-50" : "border-border bg-card hover:border-primary hover:bg-primary/5")}>
      {label && <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-muted font-display text-xs font-bold">{label}</span>}
      <T s={text} />
    </button>
  );
}

/** Tampilkan ringkasan akhir dan tombol selesai. Hub yang mencatat poin. */
export function FinishCard({ title, emoji, lines, points, stars, onDone }: { title: string; emoji: string; lines: string[]; points: number; stars?: number; onDone: () => void }) {
  return (
    <div className="rounded-3xl border-2 border-primary/40 bg-gradient-to-b from-primary/15 to-card p-6 text-center">
      <div className="text-6xl">{emoji}</div>
      <div className="mt-2 font-display text-2xl font-bold">{title}</div>
      {stars !== undefined && <div className="mt-2 flex justify-center"><Stars n={stars} size="size-9" /></div>}
      <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-amber-400/20 px-4 py-1.5 font-display text-lg font-bold text-amber-700 dark:text-amber-300"><Trophy className="size-5" /> +{points} poin game</div>
      <div className="mt-2 space-y-0.5 text-sm text-muted-foreground">{lines.map((l) => <div key={l}>{l}</div>)}</div>
      <button type="button" onClick={onDone} className="mt-4 rounded-2xl border-b-4 border-primary-ink/60 bg-primary px-6 py-2.5 font-display font-bold text-primary-foreground active:translate-y-0.5 active:border-b-2">Lanjut</button>
    </div>
  );
}

/** Pemanggil sekali: panggil onFinish tepat satu kali saat `done` menjadi true. */
export function useOnce(done: boolean, fn: () => void) {
  const ran = useRef(false);
  useEffect(() => { if (done && !ran.current) { ran.current = true; fn(); } }, [done]); // eslint-disable-line react-hooks/exhaustive-deps
}

export function useTicker(ms: number, active: boolean, fn: () => void) {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => ref.current(), ms);
    return () => clearInterval(id);
  }, [ms, active]);
}

export const useMemoPick = (pool: Q[], n: number) => useMemo(() => pick(pool, n), []); // eslint-disable-line react-hooks/exhaustive-deps
export { useState };

/* ---------- Suara sederhana (WebAudio), dapat dimatikan ---------- */
let actx: AudioContext | null = null;
export const isMuted = () => { try { return localStorage.getItem("pelajaranku:mute") === "1"; } catch { return false; } };
export const setMuted = (v: boolean) => { try { localStorage.setItem("pelajaranku:mute", v ? "1" : "0"); } catch { /* ignore */ } };
export function beep(freq: number, dur = 0.12, type: OscillatorType = "sine") {
  try {
    if (isMuted()) return;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    actx ??= new AC();
    const o = actx.createOscillator(); const g = actx.createGain();
    o.type = type; o.frequency.value = freq; g.gain.value = 0.05;
    o.connect(g); g.connect(actx.destination);
    o.start(); g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + dur); o.stop(actx.currentTime + dur);
  } catch { /* ignore */ }
}
export const sfx = { good: () => { beep(660, 0.1); setTimeout(() => beep(880, 0.12), 90); }, bad: () => beep(160, 0.25, "sawtooth"), tick: () => beep(520, 0.05, "square") };
