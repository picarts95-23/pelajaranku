import { useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { poolFor } from "@/content/game/subjects";
import { Bar, FinishCard, Hearts, Panel, T, pick, pts, sfx, shuffle, useOnce, type GameProps } from "./common";

/* ============================================================
   LOMPAT BATU — bantu katak menyeberang sungai dengan jawaban benar (tanpa batas waktu)
   ============================================================ */
export function LompatBatu({ cfg, onFinish, onExit }: GameProps) {
  const total = 8;
  const qs = useMemo(() => pick(poolFor(cfg.subject, cfg.topic, cfg.diff).pool, total), [cfg]);
  const [i, setI] = useState(0);
  const [lives, setLives] = useState(3);
  const [correct, setCorrect] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const done = i >= total || lives <= 0;
  const points = pts(correct * 10 + (lives > 0 ? lives * 5 : 0), cfg);
  useOnce(done, () => onFinish({ correct, total: Math.min(i, total), points }));
  if (done) return <FinishCard title={lives > 0 ? "Berhasil menyeberang!" : "Katak tercebur!"} emoji={lives > 0 ? "🐸" : "💦"} points={points} lines={[`${correct}/${total} lompatan tepat`]} onDone={onExit} />;
  const q = qs[i];
  const choose = (k: number) => {
    if (picked !== null) return;
    setPicked(k);
    const ok = k === q.a;
    if (ok) { setCorrect((c) => c + 1); sfx.good(); } else { setLives((l) => l - 1); sfx.bad(); }
    setTimeout(() => { setPicked(null); setI((n) => n + 1); }, ok ? 800 : 1700);
  };
  return (
    <div className="grid gap-3">
      <Panel className="flex items-center justify-between py-2 text-sm font-semibold"><span>Batu {i + 1}/{total}</span><Hearts lives={lives} /><span>⭐ {correct}</span></Panel>
      <div className="rounded-3xl bg-gradient-to-b from-sky-300 to-cyan-500 p-3 shadow-inner">
        <div className="flex items-end justify-between px-1 pb-1 text-3xl">
          <span>🏝️</span>
          <div className="relative mx-2 h-9 flex-1">
            <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded bg-white/50" />
            {Array.from({ length: total }, (_, n) => <span key={n} className={cn("absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full", n < i ? "bg-emerald-400" : "bg-white/70")} style={{ left: `${((n + 0.5) / total) * 100}%` }} />)}
            <span className="absolute top-1/2 -translate-x-1/2 -translate-y-[85%] text-3xl transition-all duration-700" style={{ left: `${((Math.min(i + (picked === q.a ? 1 : 0), total) + 0.0) / total) * 92 + 4}%` }}>{picked !== null && picked !== q.a ? "💦" : "🐸"}</span>
          </div>
          <span>🏁</span>
        </div>
        <p className="mt-2 rounded-2xl bg-white/90 p-3 font-display text-base font-bold leading-snug text-slate-800"><T s={q.q} /></p>
        <div className="mt-3 grid grid-cols-2 gap-3">
          {q.o.map((o, k) => {
            const state = picked === null ? "" : k === q.a ? "right" : k === picked ? "wrong" : "dim";
            return (
              <button key={k} type="button" disabled={picked !== null} onClick={() => choose(k)}
                className={cn("min-h-16 rounded-[2rem] border-b-4 px-3 py-2 text-sm font-bold shadow-lg transition active:translate-y-0.5",
                  state === "right" ? "scale-105 border-emerald-700 bg-emerald-400 text-white" : state === "wrong" ? "translate-y-2 border-rose-700 bg-rose-400 text-white opacity-70" : state === "dim" ? "border-emerald-900/40 bg-emerald-200/60 text-emerald-900/60" : "border-emerald-700 bg-emerald-300 text-emerald-950 hover:-translate-y-0.5")}>
                🪷 <T s={o} />
              </button>
            );
          })}
        </div>
      </div>
      <p className="text-center text-xs text-muted-foreground">Pilih batu teratai yang berisi jawaban benar. Tidak ada batas waktu, pikirkan baik-baik.</p>
    </div>
  );
}

/* ============================================================
   CARI KATA — temukan jawaban petunjuk di dalam kotak huruf
   ============================================================ */
const GS = 9;
type Dir = [number, number];
const DIRS: Dir[] = [[1, 0], [0, 1], [1, 1]];
function buildGrid(words: string[]) {
  const g: string[][] = Array.from({ length: GS }, () => Array(GS).fill(""));
  const placed: { word: string; cells: [number, number][] }[] = [];
  for (const w of words) {
    for (let t = 0; t < 200; t++) {
      const [dx, dy] = DIRS[Math.floor(Math.random() * DIRS.length)];
      const x0 = Math.floor(Math.random() * GS), y0 = Math.floor(Math.random() * GS);
      const x1 = x0 + dx * (w.length - 1), y1 = y0 + dy * (w.length - 1);
      if (x1 >= GS || y1 >= GS) continue;
      const cells: [number, number][] = w.split("").map((_, k) => [x0 + dx * k, y0 + dy * k]);
      if (cells.some(([x, y], k) => g[y][x] && g[y][x] !== w[k])) continue;
      cells.forEach(([x, y], k) => { g[y][x] = w[k]; });
      placed.push({ word: w, cells });
      break;
    }
  }
  const A = "ABCDEFGHIJKLMNOPRSTU";
  for (let y = 0; y < GS; y++) for (let x = 0; x < GS; x++) if (!g[y][x]) g[y][x] = A[Math.floor(Math.random() * A.length)];
  return { g, placed };
}

export function CariKata({ cfg, onFinish, onExit }: GameProps) {
  const setup = useMemo(() => {
    const src = cfg.subject.words.filter((w) => /^[A-Z]{4,8}$/.test(w.word));
    const byTopic = cfg.topic !== "all" ? src.filter((w) => w.t === cfg.topic) : src;
    const chosen = shuffle(byTopic.length >= 5 ? byTopic : src).slice(0, 6);
    const { g, placed } = buildGrid(chosen.map((w) => w.word));
    return { g, placed, clues: chosen.filter((w) => placed.some((p) => p.word === w.word)) };
  }, [cfg]);
  const [found, setFound] = useState<string[]>([]);
  const [hints, setHints] = useState<string[]>([]);
  const [sel, setSel] = useState<[number, number][]>([]);
  const startCell = useRef<[number, number] | null>(null);
  const done = found.length >= setup.clues.length;
  const points = pts(found.length * 10 + 10 - hints.length * 3, cfg);
  useOnce(done, () => onFinish({ correct: found.length, total: setup.clues.length, points }));
  if (done) return <FinishCard title="Semua kata ditemukan!" emoji="🔎" points={points} lines={[`${found.length} kata, ${hints.length} bantuan dipakai`]} onDone={onExit} />;

  const cellAt = (e: React.PointerEvent): [number, number] | null => {
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-c]") as HTMLElement | null;
    if (!el) return null; const [x, y] = el.dataset.c!.split(",").map(Number); return [x, y];
  };
  const line = (a: [number, number], b: [number, number]): [number, number][] => {
    const dx = b[0] - a[0], dy = b[1] - a[1]; const n = Math.max(Math.abs(dx), Math.abs(dy));
    if (!(dx === 0 || dy === 0 || Math.abs(dx) === Math.abs(dy))) return [a];
    const sx = Math.sign(dx), sy = Math.sign(dy);
    return Array.from({ length: n + 1 }, (_, k) => [a[0] + sx * k, a[1] + sy * k] as [number, number]);
  };
  const end = () => {
    const word = sel.map(([x, y]) => setup.g[y][x]).join("");
    const hit = setup.clues.find((c) => (c.word === word || c.word === [...word].reverse().join("")) && !found.includes(c.word));
    if (hit && sel.length > 1) { setFound((f) => [...f, hit.word]); sfx.good(); } else if (sel.length > 1) sfx.bad();
    startCell.current = null; setSel([]);
  };
  const foundCells = new Set(setup.placed.filter((p) => found.includes(p.word)).flatMap((p) => p.cells.map(([x, y]) => `${x},${y}`)));
  const hintCells = new Set(setup.placed.filter((p) => hints.includes(p.word) && !found.includes(p.word)).map((p) => `${p.cells[0][0]},${p.cells[0][1]}`));
  const selSet = new Set(sel.map(([x, y]) => `${x},${y}`));
  const nextHint = () => { const p = setup.placed.find((q) => !found.includes(q.word) && !hints.includes(q.word)); if (p) setHints((h) => [...h, p.word]); };

  return (
    <div className="grid gap-3">
      <Panel className="space-y-1.5">
        <div className="flex justify-between text-sm font-semibold"><span>Ditemukan {found.length}/{setup.clues.length}</span><button type="button" className="text-xs text-primary underline" onClick={nextHint}>💡 Tandai huruf awal</button></div>
        <Bar value={found.length} max={setup.clues.length} className="bg-emerald-500" />
        <ul className="grid gap-1 text-xs sm:grid-cols-2">
          {setup.clues.map((c) => <li key={c.word} className={cn("rounded-lg px-2 py-1", found.includes(c.word) ? "bg-emerald-500/15 line-through" : "bg-muted/50")}>{found.includes(c.word) ? `✔ ${c.word}` : `${c.hint} · ${c.word.length} huruf`}</li>)}
        </ul>
      </Panel>
      <div className="mx-auto grid w-full max-w-sm touch-none select-none gap-0.5 rounded-2xl bg-indigo-900/80 p-1.5" style={{ gridTemplateColumns: `repeat(${GS}, 1fr)` }}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); const c = cellAt(e); if (c) { startCell.current = c; setSel([c]); } }}
        onPointerMove={(e) => { const s = startCell.current; if (!s) return; const c = cellAt(e); if (c) setSel(line(s, c)); }}
        onPointerUp={end}>
        {setup.g.flatMap((row, y) => row.map((ch, x) => {
          const k = `${x},${y}`;
          return <div key={k} data-c={k} className={cn("grid aspect-square place-items-center rounded-md font-display text-base font-bold", foundCells.has(k) ? "bg-emerald-400 text-emerald-950" : selSet.has(k) ? "bg-amber-300 text-slate-900" : hintCells.has(k) ? "bg-sky-300 text-slate-900" : "bg-indigo-100 text-indigo-950")}>{ch}</div>;
        }))}
      </div>
      <p className="text-center text-xs text-muted-foreground">Geser jari dari huruf pertama ke terakhir secara lurus (kanan, bawah, atau miring ke kanan-bawah).</p>
    </div>
  );
}

/* ============================================================
   SUSUN PERIBAHASA — urutkan kata menjadi peribahasa yang utuh
   ============================================================ */
export function SusunPeribahasa({ cfg, onFinish, onExit }: GameProps) {
  const items = useMemo(() => shuffle(cfg.subject.cards.filter((c) => c.t === "peribahasa" && c.f.split(" ").length <= 9)).slice(0, 6), [cfg]);
  const [i, setI] = useState(0);
  const [bag, setBag] = useState<number[]>([]);
  const [ans, setAns] = useState<number[]>([]);
  const [fails, setFails] = useState(0);
  const [score, setScore] = useState(0);
  const [solved, setSolved] = useState(0);
  const [note, setNote] = useState<"" | "ok" | "bad">("");
  const done = i >= items.length;
  const points = pts(score, cfg);
  useOnce(done, () => onFinish({ correct: solved, total: items.length, points }));
  const words = useMemo(() => (items[i] ? items[i].f.split(" ") : []), [items, i]);
  const order = useMemo(() => shuffle(words.map((_, k) => k)), [words]);
  const cur = bag.length || ans.length ? bag : order;
  const ready = bag.length + ans.length > 0;
  if (done) return <FinishCard title="Selesai!" emoji="🧩" points={points} lines={[`${solved}/${items.length} peribahasa tersusun`]} onDone={onExit} />;
  const c = items[i];
  const pool = ready ? bag : order;
  void cur;
  const take = (k: number) => { if (note) return; if (!ready) { setBag(order.filter((x) => x !== k)); setAns([k]); } else { setBag(bag.filter((x) => x !== k)); setAns([...ans, k]); } };
  const back = (pos: number) => { if (note) return; const k = ans[pos]; setAns(ans.filter((_, n) => n !== pos)); setBag([...bag, k]); };
  const advance = (ok: boolean) => { setNote(ok ? "ok" : "bad"); setTimeout(() => { setNote(""); setBag([]); setAns([]); setFails(0); setI((n) => n + 1); }, ok ? 800 : 2200); };
  const check = () => {
    const text = ans.map((k) => words[k]).join(" ");
    if (text === c.f) { setScore((s) => s + Math.max(6, 14 - fails * 4)); setSolved((s) => s + 1); sfx.good(); advance(true); }
    else { sfx.bad(); const nf = fails + 1; setFails(nf); if (nf >= 3) advance(false); else { setNote("bad"); setTimeout(() => { setNote(""); setBag(order); setAns([]); }, 700); } }
  };
  return (
    <div className="grid gap-3">
      <Panel className="flex justify-between py-2 text-sm font-semibold"><span>Peribahasa {i + 1}/{items.length}</span><span>{"❤️".repeat(Math.max(0, 3 - fails))}</span><span>Skor {score}</span></Panel>
      <Panel><div className="text-xs font-bold uppercase text-amber-600">Maknanya</div><p className="font-display text-base font-bold"><T s={c.b} /></p></Panel>
      <div className={cn("flex min-h-24 flex-wrap content-start gap-2 rounded-3xl border-2 border-dashed p-3", note === "ok" ? "border-emerald-500 bg-emerald-500/10" : note === "bad" ? "border-rose-500 bg-rose-500/10" : "border-border bg-muted/30")}>
        {note === "bad" && fails >= 3 ? <span className="font-display font-bold">{c.f}</span> : ans.length ? ans.map((k, pos) => <button key={pos} type="button" onClick={() => back(pos)} className="rounded-xl border-b-4 border-indigo-700 bg-indigo-500 px-3 py-1.5 text-sm font-bold text-white">{words[k]}</button>) : <span className="text-sm text-muted-foreground">Ketuk kata di bawah untuk menyusun peribahasa…</span>}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {pool.map((k) => <button key={k} type="button" onClick={() => take(k)} className="rounded-xl border-2 border-b-4 border-border bg-card px-3 py-1.5 text-sm font-bold hover:border-primary">{words[k]}</button>)}
      </div>
      <div className="flex justify-center gap-2">
        <Button variant="outline" size="sm" disabled={!ans.length || !!note} onClick={() => { setBag(order); setAns([]); }}>Ulangi</Button>
        <Button size="sm" disabled={ans.length !== words.length || !!note} onClick={check}>Periksa</Button>
      </div>
    </div>
  );
}
