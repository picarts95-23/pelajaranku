import { useMemo, useState } from "react";
import { Check, Lock, Play, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Bar, FinishCard, Hearts, Option, Panel, T, pick, shuffle, useOnce, type GameProps, type Ready } from "./common";

export const PATH_LEVELS = 20;
const levelDiffs = (lv: number): (1 | 2 | 3)[] => (lv <= 3 ? [1] : lv <= 6 ? [1, 2] : lv <= 10 ? [2] : lv <= 15 ? [2, 3] : [3]);
const NODE_ICON = ["📖", "✏️", "🧩", "🔤", "🎯", "⭐"];

type Item = { q: string; shown: string | null; truth: boolean; o: string[]; a: number; retry: boolean };

function buildLesson(pool: Ready[]): Item[] {
  return pool.map((r, i) => {
    if (i % 3 === 2) { // benar / salah
      const right = Math.random() < 0.5;
      const idx = right ? r.a : shuffle(r.o.map((_, k) => k).filter((k) => k !== r.a))[0];
      return { q: r.q, shown: r.o[idx], truth: right, o: [], a: 0, retry: false };
    }
    return { q: r.q, shown: null, truth: true, o: r.o, a: r.a, retry: false };
  });
}

export function Jalur({ cfg, onFinish, onExit, progress = {} }: GameProps & { progress?: Record<number, number> }) {
  const [level, setLevel] = useState<number | null>(null);
  const [done, setDone] = useState<null | { stars: number; points: number; ok: boolean; first: number; total: number; level: number }>(null);
  const unlocked = Math.min(PATH_LEVELS, Math.max(0, ...Object.keys(progress).map(Number).filter((l) => (progress[l] ?? 0) > 0)) + 1);
  const totalStars = Object.values(progress).reduce((a, b) => a + b, 0);

  if (done) {
    return <FinishCard title={done.ok ? `Tingkat ${done.level} selesai!` : "Nyawa habis, coba lagi!"} emoji={done.ok ? "🎉" : "💪"} stars={done.ok ? done.stars : 0} points={done.points}
      lines={[`${done.first}/${done.total} benar di percobaan pertama`]} onDone={() => { setDone(null); setLevel(null); }} />;
  }
  if (level !== null) {
    return <Lesson cfg={cfg} level={level} onQuit={() => setLevel(null)}
      onEnd={(r) => {
        setDone({ ...r, level });
        onFinish({ correct: r.first, total: r.total, points: r.points, level: r.ok ? level : undefined, stars: r.ok ? r.stars : undefined });
      }} />;
  }
  return (
    <div className="grid gap-4">
      <Panel className="bg-gradient-to-r from-emerald-500/15 to-sky-500/15">
        <div className="flex items-center justify-between gap-2">
          <div><div className="font-display text-lg font-bold">Jalur Belajar</div><div className="text-xs text-muted-foreground">{PATH_LEVELS} level, makin lama makin sulit. Selesaikan level untuk membuka berikutnya.</div></div>
          <div className="text-right"><div className="flex items-center justify-end gap-1 font-display font-bold text-amber-600"><Star className="size-4 fill-amber-400 text-amber-400" /> {totalStars}/{PATH_LEVELS * 3}</div><div className="text-xs text-muted-foreground">Level {Math.min(unlocked, PATH_LEVELS)}</div></div>
        </div>
        <div className="mt-3"><Bar value={totalStars} max={PATH_LEVELS * 3} className="bg-amber-400" /></div>
      </Panel>
      <div className="relative mx-auto flex w-full max-w-sm flex-col-reverse items-center gap-3 py-2">
        {Array.from({ length: PATH_LEVELS }, (_, i) => i + 1).map((lv) => {
          const stars = progress[lv] ?? 0;
          const open = lv <= unlocked;
          const offset = [0, 38, 62, 38, 0, -38, -62, -38][(lv - 1) % 8];
          const boss = lv % 5 === 0;
          return (
            <button key={lv} type="button" disabled={!open} onClick={() => setLevel(lv)} style={{ transform: `translateX(${offset}px)` }} aria-label={`Level ${lv}`}
              className={cn("relative grid size-16 place-items-center rounded-full border-b-[6px] text-2xl shadow-lg transition active:translate-y-1 active:border-b-2",
                boss ? "size-20" : "",
                !open ? "border-slate-400 bg-slate-300 text-slate-500 dark:border-slate-700 dark:bg-slate-600" : stars > 0 ? "border-emerald-700 bg-emerald-500 text-white" : "animate-pulse border-sky-700 bg-sky-500 text-white")}>
              {!open ? <Lock className="size-6" /> : stars > 0 ? <Check className="size-7" /> : lv === unlocked ? <Play className="size-7 fill-white" /> : NODE_ICON[lv % NODE_ICON.length]}
              <span className="absolute -left-7 top-1/2 -translate-y-1/2 font-display text-xs font-bold text-muted-foreground">{boss ? "👑" : lv}</span>
              {stars > 0 && <span className="absolute -bottom-3 flex">{[1, 2, 3].map((n) => <Star key={n} className={cn("size-4", n <= stars ? "fill-amber-400 text-amber-400" : "text-slate-400")} />)}</span>}
            </button>
          );
        })}
      </div>
      <Button variant="ghost" onClick={onExit}>Kembali ke menu</Button>
    </div>
  );
}

function Lesson({ cfg, level, onEnd, onQuit }: { cfg: GameProps["cfg"]; level: number; onQuit: () => void; onEnd: (r: { stars: number; points: number; ok: boolean; first: number; total: number }) => void }) {
  const size = level > 10 ? 10 : 8;
  const initial = useMemo(() => {
    const diffs = levelDiffs(level);
    const base = cfg.topic === "all" ? cfg.subject.mc : cfg.subject.mc.filter((q) => q.t === cfg.topic);
    let pool = base.filter((q) => diffs.includes(q.d));
    if (pool.length < 6) pool = base.length >= 6 ? base : cfg.subject.mc;
    return buildLesson(pick(pool, size));
  }, [cfg, level, size]);
  const [queue, setQueue] = useState<Item[]>(initial);
  const [i, setI] = useState(0);
  const [lives, setLives] = useState(3);
  const [mistakes, setMistakes] = useState(0);
  const [firstOk, setFirstOk] = useState(0);
  const [fb, setFb] = useState<null | { ok: boolean; picked: number; text: string }>(null);
  const [streak, setStreak] = useState(0);
  const finished = i >= queue.length || lives <= 0;
  const ok = lives > 0;
  const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
  const points = ok ? Math.min(150, Math.round((firstOk * 6 + stars * 10 + level * 2) * (cfg.diff ? 1 : 1))) : firstOk * 2;
  useOnce(finished, () => onEnd({ stars, points, ok, first: firstOk, total: size }));
  if (finished) return null;

  const cur = queue[i];
  const answer = (choice: number | boolean) => {
    if (fb) return;
    const right = cur.shown !== null ? choice === cur.truth : choice === cur.a;
    const text = cur.shown !== null ? (cur.truth ? "Pernyataan ini benar." : "Pernyataan ini salah.") : `Jawaban: ${cur.o[cur.a]}`;
    setFb({ ok: right, picked: typeof choice === "number" ? choice : choice ? 1 : 0, text });
    if (right) { if (!cur.retry) setFirstOk((n) => n + 1); setStreak((s) => s + 1); }
    else { setLives((l) => l - 1); setMistakes((m) => m + 1); setStreak(0); if (!cur.retry) setQueue((qs) => [...qs, { ...cur, retry: true }]); }
  };
  const next = () => { setFb(null); setI((n) => n + 1); };

  return (
    <div className="grid gap-3">
      <div className="flex items-center gap-3">
        <button type="button" onClick={onQuit} className="text-xl text-muted-foreground" aria-label="Keluar dari tingkat">✕</button>
        <div className="flex-1"><Bar value={i} max={queue.length} className="bg-emerald-500" /></div>
        <Hearts lives={lives} />
      </div>
      <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground"><span>Tingkat {level}</span>{streak > 1 && <span className="text-orange-500">🔥 {streak} beruntun</span>}</div>
      <Panel>
        {cur.shown !== null ? (
          <div className="space-y-3">
            <div className="text-xs font-bold uppercase tracking-wide text-sky-600">Benar atau salah?</div>
            <p className="font-display text-lg font-bold"><T s={cur.q} /></p>
            <div className="rounded-2xl bg-muted/50 p-3 text-center font-display text-xl font-bold"><T s={cur.shown} /></div>
          </div>
        ) : (
          <div className="space-y-1"><div className="text-xs font-bold uppercase tracking-wide text-emerald-600">Pilih jawaban yang tepat</div><p className="font-display text-lg font-bold leading-snug"><T s={cur.q} /></p></div>
        )}
      </Panel>
      {cur.shown !== null ? (
        <div className="grid grid-cols-2 gap-2">
          <Option text="✔ Benar" disabled={!!fb} onClick={() => answer(true)} state={fb ? (cur.truth ? "right" : fb.picked === 1 ? "wrong" : "dim") : undefined} />
          <Option text="✘ Salah" disabled={!!fb} onClick={() => answer(false)} state={fb ? (!cur.truth ? "right" : fb.picked === 0 ? "wrong" : "dim") : undefined} />
        </div>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2">
          {cur.o.map((o, k) => <Option key={k} text={o} disabled={!!fb} onClick={() => answer(k)} state={fb ? (k === cur.a ? "right" : k === fb.picked ? "wrong" : "dim") : undefined} />)}
        </div>
      )}
      {fb && (
        <div className={cn("rounded-2xl p-3", fb.ok ? "bg-emerald-500/15 text-emerald-800 dark:text-emerald-200" : "bg-rose-500/15 text-rose-800 dark:text-rose-200")}>
          <div className="font-display font-bold">{fb.ok ? "Benar! 🎉" : "Kurang tepat"}</div>
          {!fb.ok && <div className="text-sm"><T s={fb.text} /></div>}
          <Button className="mt-2 w-full" onClick={next}>Lanjut</Button>
        </div>
      )}
    </div>
  );
}
