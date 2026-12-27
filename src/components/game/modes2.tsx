import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { poolFor } from "@/content/game/subjects";
import { FinishCard, Hearts, Panel, T, pick, pts, shuffle, useOnce, useTicker, type GameProps, type Ready } from "./common";

/* ---------- Ular Pintar (Snake) ---------- */
const N = 12;
type P = { x: number; y: number };
const DIRS: Record<string, P> = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
const FOOD_COLORS = ["bg-rose-500", "bg-sky-500", "bg-amber-500", "bg-violet-500"];
const same = (a: P, b: P) => a.x === b.x && a.y === b.y;
const start = (): P[] => [{ x: 5, y: 6 }, { x: 4, y: 6 }, { x: 3, y: 6 }];

function spawn(snake: P[], answerIdx: number): { x: number; y: number; k: number }[] {
  const used: P[] = [...snake];
  const out: { x: number; y: number; k: number }[] = [];
  for (let k = 0; k < 4; k++) {
    let p: P; let tries = 0;
    do { p = { x: Math.floor(Math.random() * N), y: Math.floor(Math.random() * N) }; tries++; }
    while (tries < 200 && (used.some((u) => same(u, p)) || Math.abs(p.x - snake[0].x) + Math.abs(p.y - snake[0].y) < 3));
    used.push(p); out.push({ ...p, k });
  }
  void answerIdx;
  return out;
}

type G = { snake: P[]; dir: string; nd: string; foods: { x: number; y: number; k: number }[]; qi: number; lives: number; correct: number; msg: string };

export function Ular({ cfg, onFinish, onExit }: GameProps) {
  const qs = useMemo<Ready[]>(() => pick(poolFor(cfg.subject, cfg.topic, cfg.diff).pool, 10), [cfg]);
  const [g, setG] = useState<G>(() => ({ snake: start(), dir: "right", nd: "right", foods: spawn(start(), qs[0].a), qi: 0, lives: 3, correct: 0, msg: "Gerakkan ular ke jawaban yang benar!" }));
  const done = g.lives <= 0 || g.qi >= qs.length;
  const points = pts(g.correct * 9 + g.snake.length, cfg);
  useOnce(done, () => onFinish({ correct: g.correct, total: g.qi, points }));
  const speed = cfg.diff === 3 ? 170 : cfg.diff === 2 ? 210 : 260;

  useTicker(speed, !done, () => setG((p) => {
    const d = DIRS[p.nd];
    const head = { x: p.snake[0].x + d.x, y: p.snake[0].y + d.y };
    const crash = head.x < 0 || head.y < 0 || head.x >= N || head.y >= N || p.snake.slice(0, -1).some((s) => same(s, head));
    if (crash) { const s = start(); return { ...p, snake: s, dir: "right", nd: "right", foods: spawn(s, qs[p.qi].a), lives: p.lives - 1, msg: "Menabrak! Nyawa berkurang." }; }
    const food = p.foods.find((f) => same(f, head));
    if (!food) return { ...p, dir: p.nd, snake: [head, ...p.snake.slice(0, -1)] };
    if (food.k === qs[p.qi].a) {
      const snake = [head, ...p.snake];
      const qi = p.qi + 1;
      return { ...p, dir: p.nd, snake, qi, correct: p.correct + 1, foods: qi < qs.length ? spawn(snake, qs[qi].a) : [], msg: "Benar! Ular bertambah panjang 🐍" };
    }
    const snake = [head, ...p.snake.slice(0, -1)];
    return { ...p, dir: p.nd, snake, lives: p.lives - 1, foods: spawn(snake, qs[p.qi].a), msg: "Salah! Lihat lagi soalnya." };
  }));

  const turn = (name: string) => setG((p) => {
    const a = DIRS[name], b = DIRS[p.dir];
    return a.x + b.x === 0 && a.y + b.y === 0 ? p : { ...p, nd: name };
  });
  useEffect(() => {
    const map: Record<string, string> = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", w: "up", s: "down", a: "left", d: "right" };
    const h = (e: KeyboardEvent) => { const n = map[e.key]; if (n) { e.preventDefault(); turn(n); } };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);
  const touch = useRef<P | null>(null);

  if (done) return <FinishCard title={g.lives <= 0 ? "Permainan berakhir" : "Semua soal terjawab!"} emoji="🐍" points={points} lines={[`${g.correct} jawaban benar`, `Panjang ular: ${g.snake.length}`]} onDone={onExit} />;
  const q = qs[g.qi];
  return (
    <div className="grid gap-3">
      <Panel className="space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold"><span>Soal {g.qi + 1}/{qs.length}</span><Hearts lives={g.lives} /><span>🐍 {g.snake.length}</span></div>
        <p className="font-display text-base font-bold leading-snug"><T s={q.q} /></p>
        <div className="grid grid-cols-2 gap-1.5">
          {q.o.map((o, k) => <div key={k} className="flex items-center gap-2 rounded-xl bg-muted/50 px-2 py-1.5 text-xs font-semibold"><span className={cn("grid size-6 shrink-0 place-items-center rounded-md font-display text-white", FOOD_COLORS[k])}>{"ABCD"[k]}</span><T s={o} /></div>)}
        </div>
      </Panel>
      <div className="mx-auto w-full max-w-sm touch-none select-none rounded-2xl border-4 border-emerald-800 bg-emerald-900 p-1"
        onTouchStart={(e) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
        onTouchEnd={(e) => {
          const s = touch.current; if (!s) return;
          const dx = e.changedTouches[0].clientX - s.x, dy = e.changedTouches[0].clientY - s.y;
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
          turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up"));
        }}>
        <div className="grid aspect-square" style={{ gridTemplateColumns: `repeat(${N}, 1fr)` }}>
          {Array.from({ length: N * N }, (_, n) => {
            const x = n % N, y = Math.floor(n / N);
            const idx = g.snake.findIndex((s) => s.x === x && s.y === y);
            const food = g.foods.find((f) => f.x === x && f.y === y);
            return (
              <div key={n} className={cn("grid place-items-center text-[10px] font-bold text-white", (x + y) % 2 ? "bg-emerald-800" : "bg-emerald-700/80",
                idx === 0 && "rounded-md !bg-lime-300", idx > 0 && "rounded-sm !bg-lime-500", food && cn("rounded-full", FOOD_COLORS[food.k]))}>
                {food ? "ABCD"[food.k] : idx === 0 ? "•" : ""}
              </div>
            );
          })}
        </div>
      </div>
      <div className="text-center text-xs text-muted-foreground">{g.msg}</div>
      <div className="mx-auto grid w-40 grid-cols-3 gap-1">
        <span /><Button size="icon" variant="outline" aria-label="Atas" onClick={() => turn("up")}><ArrowUp className="size-5" /></Button><span />
        <Button size="icon" variant="outline" aria-label="Kiri" onClick={() => turn("left")}><ArrowLeft className="size-5" /></Button>
        <Button size="icon" variant="outline" aria-label="Bawah" onClick={() => turn("down")}><ArrowDown className="size-5" /></Button>
        <Button size="icon" variant="outline" aria-label="Kanan" onClick={() => turn("right")}><ArrowRight className="size-5" /></Button>
      </div>
    </div>
  );
}

/* ---------- Tebak Kata (Wordle) ---------- */
type St = "hit" | "near" | "miss";
function evaluate(guess: string, word: string): St[] {
  const res: St[] = Array(word.length).fill("miss");
  const left: Record<string, number> = {};
  for (let i = 0; i < word.length; i++) { if (guess[i] === word[i]) res[i] = "hit"; else left[word[i]] = (left[word[i]] ?? 0) + 1; }
  for (let i = 0; i < word.length; i++) if (res[i] !== "hit" && left[guess[i]]) { res[i] = "near"; left[guess[i]]--; }
  return res;
}
const ST_CLASS: Record<St, string> = { hit: "border-emerald-600 bg-emerald-500 text-white", near: "border-amber-500 bg-amber-400 text-white", miss: "border-slate-500 bg-slate-500 text-white" };

export function TebakKata({ cfg, onFinish, onExit }: GameProps) {
  const words = useMemo(() => shuffle(cfg.subject.scrambles.filter((w) => /^[A-Z]{4,9}$/.test(w.word))).slice(0, 3), [cfg]);
  const [wi, setWi] = useState(0);
  const [guesses, setGuesses] = useState<string[]>([]);
  const [cur, setCur] = useState("");
  const [score, setScore] = useState(0);
  const [solved, setSolved] = useState(0);
  const [note, setNote] = useState("");
  const done = wi >= words.length;
  const points = pts(score, cfg);
  useOnce(done, () => onFinish({ correct: solved, total: words.length, points }));
  if (done) return <FinishCard title="Selesai!" emoji="🔤" points={points} lines={[`${solved}/${words.length} kata tertebak`]} onDone={onExit} />;
  const w = words[wi];
  const MAX = 6;
  const keyState: Record<string, St> = {};
  guesses.forEach((g) => evaluate(g, w.word).forEach((s, i) => { const c = g[i]; if (keyState[c] !== "hit" && !(keyState[c] === "near" && s === "miss")) keyState[c] = s; }));

  const type = (c: string) => { if (cur.length < w.word.length) setCur(cur + c); };
  const submit = () => {
    if (cur.length !== w.word.length) { setNote(`Isi ${w.word.length} huruf dulu`); return; }
    setNote("");
    const next = [...guesses, cur];
    setGuesses(next); setCur("");
    const won = cur === w.word;
    if (won || next.length >= MAX) {
      if (won) { setSolved((s) => s + 1); setScore((s) => s + 10 + (MAX - next.length) * 6); } else setNote(`Jawaban: ${w.word}`);
      setTimeout(() => { setWi((n) => n + 1); setGuesses([]); setNote(""); }, won ? 600 : 1800);
    }
  };

  return (
    <div className="grid gap-3">
      <Panel className="text-center">
        <div className="text-xs font-semibold text-muted-foreground">Kata {wi + 1}/{words.length} · {w.word.length} huruf</div>
        <p className="mt-1 font-display text-base font-bold">💡 {w.hint}</p>
      </Panel>
      <div className="grid justify-center gap-1.5">
        {Array.from({ length: MAX }, (_, r) => {
          const g = guesses[r]; const ev = g ? evaluate(g, w.word) : null;
          const text = g ?? (r === guesses.length ? cur : "");
          return (
            <div key={r} className="flex justify-center gap-1.5">
              {w.word.split("").map((_, c) => (
                <div key={c} className={cn("grid size-10 place-items-center rounded-lg border-2 font-display text-lg font-bold sm:size-11", ev ? ST_CLASS[ev[c]] : text[c] ? "border-primary" : "border-border")}>{text[c] ?? ""}</div>
              ))}
            </div>
          );
        })}
      </div>
      {note && <div className="text-center text-sm font-semibold text-rose-500">{note}</div>}
      <div className="grid gap-1">
        {["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"].map((row, ri) => (
          <div key={row} className="flex justify-center gap-1">
            {ri === 2 && <button type="button" onClick={submit} className="rounded-lg bg-primary px-2.5 text-xs font-bold text-primary-foreground">OK</button>}
            {row.split("").map((c) => (
              <button key={c} type="button" onClick={() => type(c)} className={cn("h-10 w-7 rounded-lg border-b-2 text-sm font-bold sm:w-8", keyState[c] ? ST_CLASS[keyState[c]] : "border-border bg-muted")}>{c}</button>
            ))}
            {ri === 2 && <button type="button" onClick={() => setCur(cur.slice(0, -1))} className="rounded-lg bg-muted px-2.5 text-sm font-bold" aria-label="Hapus">⌫</button>}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Kartu Pasangan ---------- */
type Card = { id: number; pair: number; text: string };
export function Pasangan({ cfg, onFinish, onExit }: GameProps) {
  const pairCount = cfg.diff === 3 ? 8 : cfg.diff === 2 ? 6 : 4;
  const cards = useMemo<Card[]>(() => {
    const pairs = shuffle(cfg.subject.pairs).slice(0, pairCount);
    return shuffle(pairs.flatMap((p, n) => [{ id: n * 2, pair: n, text: p[0] }, { id: n * 2 + 1, pair: n, text: p[1] }]));
  }, [cfg, pairCount]);
  const total = cards.length / 2;
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const lock = useRef(false);
  const done = found.length === total;
  const points = pts(Math.max(10, total * 14 - moves * 3), cfg);
  useOnce(done, () => onFinish({ correct: total, total, points }));

  const flip = (c: Card) => {
    if (lock.current || open.includes(c.id) || found.includes(c.pair)) return;
    const next = [...open, c.id];
    setOpen(next);
    if (next.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = next.map((id) => cards.find((x) => x.id === id)!);
      lock.current = true;
      setTimeout(() => { if (a.pair === b.pair) setFound((f) => [...f, a.pair]); setOpen([]); lock.current = false; }, a.pair === b.pair ? 400 : 900);
    }
  };
  if (done) return <FinishCard title="Semua pasangan ketemu!" emoji="🃏" points={points} lines={[`${moves} langkah`]} onDone={onExit} />;
  return (
    <div className="grid gap-3">
      <Panel className="flex justify-between py-2 text-sm font-semibold"><span>Langkah: {moves}</span><span>Ditemukan: {found.length}/{total}</span></Panel>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {cards.map((c) => {
          const shown = open.includes(c.id) || found.includes(c.pair);
          return (
            <button key={c.id} type="button" onClick={() => flip(c)} aria-label={shown ? c.text : "Kartu tertutup"}
              className={cn("grid min-h-20 place-items-center rounded-2xl border-2 border-b-4 p-2 text-center text-xs font-semibold transition-all sm:min-h-24 sm:text-sm",
                found.includes(c.pair) ? "border-emerald-500 bg-emerald-500/15" : shown ? "border-primary bg-primary/10" : "border-primary-ink/40 bg-gradient-magic text-primary-foreground hover:scale-[1.03]")}>
              {shown ? <T s={c.text} /> : <span className="text-2xl">?</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- Tangkap Kategori ---------- */
export function Kategori({ cfg, onFinish, onExit }: GameProps) {
  const set = useMemo(() => cfg.subject.sorts[Math.floor(Math.random() * cfg.subject.sorts.length)], [cfg]);
  const items = useMemo(() => shuffle(set.items).slice(0, 14), [set]);
  const [i, setI] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [streak, setStreak] = useState(0);
  const [fb, setFb] = useState<null | { ok: boolean; answer: string }>(null);
  const done = i >= items.length;
  const points = pts(correct * 6 + streak, cfg);
  useOnce(done, () => onFinish({ correct, total: items.length, points }));
  const choose = (c: number) => {
    if (fb) return;
    const ok = c === items[i][1];
    setFb({ ok, answer: set.categories[items[i][1]] });
    if (ok) { setCorrect((s) => s + 1); setStreak((s) => s + 1); } else setStreak(0);
    setTimeout(() => { setFb(null); setI((n) => n + 1); }, ok ? 500 : 1100);
  };
  if (done) return <FinishCard title="Selesai!" emoji="🧺" points={points} lines={[set.title, `${correct}/${items.length} tepat`]} onDone={onExit} />;
  return (
    <div className="grid gap-3">
      <Panel className="flex justify-between py-2 text-sm font-semibold"><span>{set.title}</span><span>{i + 1}/{items.length}{streak > 1 ? ` 🔥${streak}` : ""}</span></Panel>
      <div className={cn("grid min-h-32 place-items-center rounded-3xl border-2 p-4 text-center shadow-card-rpg", fb ? (fb.ok ? "border-emerald-500 bg-emerald-500/15" : "border-rose-500 bg-rose-500/15") : "border-border bg-card")}>
        <div><T s={items[i][0]} className="font-display text-2xl font-bold" />{fb && !fb.ok && <div className="mt-2 text-sm">Seharusnya: <b>{fb.answer}</b></div>}</div>
      </div>
      <div className={cn("grid gap-2", set.categories.length > 2 ? "sm:grid-cols-3" : "grid-cols-2")}>
        {set.categories.map((c, k) => <button key={c} type="button" disabled={!!fb} onClick={() => choose(k)} className="rounded-2xl border-2 border-b-4 border-border bg-card px-3 py-3 font-display text-sm font-bold hover:border-primary">{c}</button>)}
      </div>
    </div>
  );
}

/* ---------- Susun Huruf ---------- */
export function Susun({ cfg, onFinish, onExit }: GameProps) {
  const words = useMemo(() => shuffle(cfg.subject.scrambles).slice(0, 6), [cfg]);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [solved, setSolved] = useState(0);
  const [picked, setPicked] = useState<number[]>([]);
  const [wrong, setWrong] = useState(false);
  const [hintUsed, setHintUsed] = useState(false);
  const done = i >= words.length;
  const current = words[i];
  const letters = useMemo(() => {
    if (!current) return [];
    let s = shuffle(current.word.split(""));
    if (s.join("") === current.word && current.word.length > 2) s = shuffle(s);
    return s;
  }, [current]);
  const points = pts(score, cfg);
  useOnce(done, () => onFinish({ correct: solved, total: words.length, points }));
  const tap = (idx: number) => {
    if (picked.includes(idx)) return;
    const next = [...picked, idx];
    setPicked(next);
    if (next.length === letters.length) {
      if (next.map((n) => letters[n]).join("") === current.word) {
        setScore((s) => s + (hintUsed ? 8 : 14)); setSolved((s) => s + 1);
        setTimeout(() => { setPicked([]); setHintUsed(false); setI((n) => n + 1); }, 500);
      } else { setWrong(true); setTimeout(() => { setWrong(false); setPicked([]); }, 800); }
    }
  };
  if (done) return <FinishCard title="Selesai!" emoji="🔠" points={points} lines={[`${solved}/${words.length} kata`]} onDone={onExit} />;
  return (
    <div className="grid gap-3">
      <Panel className="flex justify-between py-2 text-sm font-semibold"><span>Kata {i + 1}/{words.length}</span><span>Skor {score}</span></Panel>
      <Panel className="text-center">
        <p className="text-sm text-muted-foreground">Petunjuk: {current.hint}</p>
        <div className={cn("mt-3 flex min-h-14 flex-wrap justify-center gap-1.5", wrong && "animate-pulse")}>
          {current.word.split("").map((_, n) => <span key={n} className={cn("grid size-10 place-items-center rounded-xl border-2 font-display text-lg font-bold", picked[n] !== undefined ? (wrong ? "border-rose-500 bg-rose-500/10" : "border-primary bg-primary/10") : "border-dashed border-border")}>{picked[n] !== undefined ? letters[picked[n]] : ""}</span>)}
        </div>
      </Panel>
      <div className="flex flex-wrap justify-center gap-2">
        {letters.map((l, n) => <button key={n} type="button" disabled={picked.includes(n)} onClick={() => tap(n)} className="grid size-12 place-items-center rounded-xl border-2 border-b-4 border-border bg-card font-display text-xl font-bold hover:border-primary disabled:opacity-30">{l}</button>)}
      </div>
      <div className="flex justify-center gap-2">
        <Button size="sm" variant="outline" onClick={() => setPicked((p) => p.slice(0, -1))} disabled={!picked.length}>Hapus huruf</Button>
        <Button size="sm" variant="outline" onClick={() => { setHintUsed(true); setPicked([]); }}>Huruf pertama: {current.word[0]}</Button>
      </div>
    </div>
  );
}
