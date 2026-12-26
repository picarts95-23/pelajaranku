import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Brain, Heart, Layers, Puzzle, RotateCcw, Timer, Trophy, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SUBJECTS, type SubjectBank } from "@/content/game/bank";
import { cn } from "@/lib/utils";

const AR = /[\u0600-\u06FF]/;
const ARABIC_FONT = "'Amiri','Noto Naskh Arabic','Traditional Arabic',serif";

const shuffle = <T,>(a: T[]): T[] => {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
};
const T = ({ s, className }: { s: string; className?: string }) =>
  AR.test(s) && s.length < 40 && !/[A-Za-z]{3,}/.test(s)
    ? <span dir="rtl" lang="ar" style={{ fontFamily: ARABIC_FONT }} className={cn("text-xl leading-loose", className)}>{s}</span>
    : <span className={className}>{s}</span>;

const BEST = "pelajaranku:game-best:";
const loadBest = (k: string) => { try { return Number(localStorage.getItem(BEST + k) ?? 0); } catch { return 0; } };
const saveBest = (k: string, v: number) => { try { if (v > loadBest(k)) localStorage.setItem(BEST + k, String(v)); } catch { /* ignore */ } };

type GameId = "kilat" | "pasangan" | "kategori" | "susun";
const GAMES: { id: GameId; name: string; desc: string; icon: typeof Zap }[] = [
  { id: "kilat", name: "Kuis Kilat", desc: "Jawab cepat sebelum waktu habis. 3 nyawa, makin panjang beruntun makin tinggi skor.", icon: Zap },
  { id: "pasangan", name: "Kartu Pasangan", desc: "Balik kartu dan temukan pasangan istilah dengan contohnya.", icon: Layers },
  { id: "kategori", name: "Tangkap Kategori", desc: "Masukkan tiap contoh ke kategori yang tepat secepat mungkin.", icon: Brain },
  { id: "susun", name: "Susun Huruf", desc: "Urutkan huruf acak menjadi istilah yang benar dengan bantuan petunjuk.", icon: Puzzle },
];

export function GameBelajar() {
  const [subject, setSubject] = useState<SubjectBank>(SUBJECTS[0]);
  const [game, setGame] = useState<GameId | null>(null);
  const [round, setRound] = useState(0);

  if (game) {
    return (
      <div className="mx-auto grid max-w-2xl gap-4">
        <div className="flex items-center justify-between gap-2">
          <Button size="sm" variant="ghost" onClick={() => setGame(null)}><ArrowLeft className="size-4" /> Menu game</Button>
          <span className="text-sm font-semibold">{subject.emoji} {subject.label}</span>
          <Button size="sm" variant="outline" onClick={() => setRound((r) => r + 1)}><RotateCcw className="size-4" /> Ulang</Button>
        </div>
        {game === "kilat" && <Kilat key={round} bank={subject} />}
        {game === "pasangan" && <Pasangan key={round} bank={subject} />}
        {game === "kategori" && <Kategori key={round} bank={subject} />}
        {game === "susun" && <Susun key={round} bank={subject} />}
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-3xl gap-4">
      <section className="rounded-3xl border-2 border-border bg-card p-3.5 shadow-card-rpg sm:p-5">
        <div className="mb-2 font-display text-sm font-bold">1. Pilih mata pelajaran</div>
        <div className="flex flex-wrap gap-2">
          {SUBJECTS.map((s) => (
            <button key={s.id} type="button" onClick={() => setSubject(s)} aria-pressed={subject.id === s.id}
              className={cn("rounded-2xl border-2 px-4 py-2 font-display text-sm font-bold transition-colors", subject.id === s.id ? "border-primary bg-primary/10 text-primary-ink" : "border-border bg-muted/30 hover:border-primary")}>
              {s.emoji} {s.label}
            </button>
          ))}
        </div>
      </section>
      <div className="font-display text-sm font-bold">2. Pilih permainan</div>
      <div className="grid gap-3 sm:grid-cols-2">
        {GAMES.map((g) => {
          const best = loadBest(`${g.id}:${subject.id}`);
          const Icon = g.icon;
          return (
            <button key={g.id} type="button" onClick={() => { setGame(g.id); setRound((r) => r + 1); }}
              className="group flex items-start gap-3 rounded-3xl border-2 border-border bg-card p-4 text-left shadow-card-rpg transition-all hover:-translate-y-0.5 hover:border-primary">
              <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-magic text-primary-foreground"><Icon className="size-6" /></div>
              <div className="min-w-0">
                <div className="font-display text-lg font-bold">{g.name}</div>
                <p className="text-xs text-muted-foreground sm:text-sm">{g.desc}</p>
                {best > 0 && <div className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-coin-ink"><Trophy className="size-3.5" /> Rekor: {best}</div>}
              </div>
            </button>
          );
        })}
      </div>
      <p className="text-center text-xs text-muted-foreground">Rekor tersimpan di perangkat ini. Permainan hanya untuk latihan dan tidak mengubah nilai.</p>
    </div>
  );
}

function EndCard({ title, score, best, extra }: { title: string; score: number; best: number; extra?: string }) {
  return (
    <div className="rounded-3xl border-2 border-primary/40 bg-primary/10 p-5 text-center">
      <div className="font-display text-2xl font-bold">{title}</div>
      <div className="mt-1 font-display text-4xl font-bold text-primary-ink">{score}</div>
      <div className="text-sm text-muted-foreground">{extra}</div>
      <div className="mt-1 inline-flex items-center gap-1 text-sm font-semibold"><Trophy className="size-4 text-coin-ink" /> Rekor: {best}</div>
    </div>
  );
}

/* ---------- 1. Kuis Kilat ---------- */
function Kilat({ bank }: { bank: SubjectBank }) {
  const questions = useMemo(() => shuffle(bank.mc).slice(0, 10).map((q) => {
    const order = shuffle(q.o.map((_, i) => i));
    return { q: q.q, o: order.map((i) => q.o[i]), a: order.indexOf(q.a) };
  }), [bank]);
  const TIME = 15;
  const [i, setI] = useState(0);
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [left, setLeft] = useState(TIME);
  const [picked, setPicked] = useState<number | null>(null);
  const done = lives <= 0 || i >= questions.length;
  const key = `kilat:${bank.id}`;

  const settle = useCallback((choice: number | null) => {
    if (picked !== null) return;
    const ok = choice === questions[i].a;
    setPicked(choice ?? -1);
    if (ok) { setScore((s) => s + 10 + Math.max(0, left) + streak * 5); setStreak((s) => s + 1); }
    else { setLives((l) => l - 1); setStreak(0); }
    setTimeout(() => { setPicked(null); setLeft(TIME); setI((n) => n + 1); }, 900);
  }, [picked, questions, i, left, streak]);

  useEffect(() => {
    if (done || picked !== null) return;
    if (left <= 0) { settle(null); return; }
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
  }, [left, done, picked, settle]);
  useEffect(() => { if (done) saveBest(key, score); }, [done, score, key]);

  if (done) return <EndCard title={lives <= 0 ? "Nyawa habis!" : "Selesai!"} score={score} best={loadBest(key)} extra={`${Math.min(i, questions.length)} soal dijawab`} />;
  const q = questions[i];
  return (
    <div className="grid gap-3">
      <div className="flex items-center justify-between rounded-2xl border-2 border-border bg-card px-3 py-2 text-sm font-semibold">
        <span>Soal {i + 1}/{questions.length}</span>
        <span className="flex items-center gap-1"><Timer className="size-4" /> <span className={left <= 5 ? "text-destructive" : ""}>{left}s</span></span>
        <span className="flex gap-0.5">{[0, 1, 2].map((n) => <Heart key={n} className={cn("size-4", n < lives ? "fill-destructive text-destructive" : "text-muted-foreground/40")} />)}</span>
        <span>Skor {score}{streak > 1 ? ` 🔥${streak}` : ""}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary transition-all duration-1000 ease-linear" style={{ width: `${(left / TIME) * 100}%` }} /></div>
      <div className="rounded-3xl border-2 border-border bg-card p-4 shadow-card-rpg"><p className="font-display text-lg font-bold leading-snug"><T s={q.q} /></p></div>
      <div className="grid gap-2 sm:grid-cols-2">
        {q.o.map((o, k) => {
          const show = picked !== null;
          const right = show && k === q.a;
          const wrong = show && k === picked && k !== q.a;
          return (
            <button key={k} type="button" disabled={show} onClick={() => settle(k)}
              className={cn("rounded-2xl border-2 px-3 py-3 text-left text-sm font-semibold transition-colors", right ? "border-theme-emerald-500 bg-theme-emerald-500/15" : wrong ? "border-destructive bg-destructive/10" : "border-border bg-muted/30 hover:border-primary")}>
              <T s={o} />
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- 2. Kartu Pasangan ---------- */
type Card = { id: number; pair: number; text: string };
function Pasangan({ bank }: { bank: SubjectBank }) {
  const cards = useMemo<Card[]>(() => {
    const pairs = shuffle(bank.pairs).slice(0, 6);
    return shuffle(pairs.flatMap((p, n) => [{ id: n * 2, pair: n, text: p[0] }, { id: n * 2 + 1, pair: n, text: p[1] }]));
  }, [bank]);
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const lock = useRef(false);
  const done = found.length === 6;
  const key = `pasangan:${bank.id}`;
  const score = Math.max(0, 200 - moves * 8);
  useEffect(() => { if (done) saveBest(key, score); }, [done, score, key]);

  const flip = (c: Card) => {
    if (lock.current || open.includes(c.id) || found.includes(c.pair)) return;
    const next = [...open, c.id];
    setOpen(next);
    if (next.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = next.map((id) => cards.find((x) => x.id === id)!);
      lock.current = true;
      setTimeout(() => {
        if (a.pair === b.pair) setFound((f) => [...f, a.pair]);
        setOpen([]);
        lock.current = false;
      }, a.pair === b.pair ? 400 : 900);
    }
  };

  return (
    <div className="grid gap-3">
      <div className="flex justify-between rounded-2xl border-2 border-border bg-card px-3 py-2 text-sm font-semibold"><span>Langkah: {moves}</span><span>Ditemukan: {found.length}/6</span></div>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {cards.map((c) => {
          const shown = open.includes(c.id) || found.includes(c.pair);
          return (
            <button key={c.id} type="button" onClick={() => flip(c)} aria-label={shown ? c.text : "Kartu tertutup"}
              className={cn("grid min-h-20 place-items-center rounded-2xl border-2 p-2 text-center text-xs font-semibold transition-all sm:min-h-24 sm:text-sm",
                found.includes(c.pair) ? "border-theme-emerald-500 bg-theme-emerald-500/15" : shown ? "border-primary bg-primary/10" : "border-border bg-gradient-magic text-primary-foreground hover:scale-[1.03]")}>
              {shown ? <T s={c.text} /> : <span className="text-2xl">?</span>}
            </button>
          );
        })}
      </div>
      {done && <EndCard title="Semua pasangan ketemu!" score={score} best={loadBest(key)} extra={`${moves} langkah`} />}
    </div>
  );
}

/* ---------- 3. Tangkap Kategori ---------- */
function Kategori({ bank }: { bank: SubjectBank }) {
  const set = useMemo(() => bank.sorts[Math.floor(Math.random() * bank.sorts.length)], [bank]);
  const items = useMemo(() => shuffle(set.items).slice(0, 12), [set]);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [feedback, setFeedback] = useState<null | { ok: boolean; answer: string }>(null);
  const key = `kategori:${bank.id}`;
  const done = i >= items.length;
  useEffect(() => { if (done) saveBest(key, score); }, [done, score, key]);

  const choose = (c: number) => {
    if (feedback) return;
    const ok = c === items[i][1];
    setFeedback({ ok, answer: set.categories[items[i][1]] });
    if (ok) { setScore((s) => s + 10 + streak * 2); setStreak((s) => s + 1); } else setStreak(0);
    setTimeout(() => { setFeedback(null); setI((n) => n + 1); }, ok ? 500 : 1100);
  };

  if (done) return <EndCard title="Selesai!" score={score} best={loadBest(key)} extra={set.title} />;
  return (
    <div className="grid gap-3">
      <div className="flex justify-between rounded-2xl border-2 border-border bg-card px-3 py-2 text-sm font-semibold"><span>{set.title}</span><span>{i + 1}/{items.length} · Skor {score}{streak > 1 ? ` 🔥${streak}` : ""}</span></div>
      <div className={cn("grid min-h-32 place-items-center rounded-3xl border-2 p-4 text-center shadow-card-rpg", feedback ? (feedback.ok ? "border-theme-emerald-500 bg-theme-emerald-500/15" : "border-destructive bg-destructive/10") : "border-border bg-card")}>
        <div><T s={items[i][0]} className="font-display text-2xl font-bold" />{feedback && !feedback.ok && <div className="mt-2 text-sm">Seharusnya: <b>{feedback.answer}</b></div>}</div>
      </div>
      <div className={cn("grid gap-2", set.categories.length > 2 ? "sm:grid-cols-3" : "grid-cols-2")}>
        {set.categories.map((c, k) => (
          <button key={c} type="button" disabled={!!feedback} onClick={() => choose(k)} className="rounded-2xl border-2 border-border bg-muted/30 px-3 py-3 font-display text-sm font-bold hover:border-primary">{c}</button>
        ))}
      </div>
    </div>
  );
}

/* ---------- 4. Susun Huruf ---------- */
function Susun({ bank }: { bank: SubjectBank }) {
  const words = useMemo(() => shuffle(bank.scrambles).slice(0, 6), [bank]);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<number[]>([]);
  const [wrong, setWrong] = useState(false);
  const [hintUsed, setHintUsed] = useState(false);
  const done = i >= words.length;
  const key = `susun:${bank.id}`;
  const current = words[i];
  const letters = useMemo(() => {
    if (!current) return [];
    let s = shuffle(current.word.split(""));
    if (s.join("") === current.word && current.word.length > 2) s = shuffle(s);
    return s;
  }, [current]);
  useEffect(() => { if (done) saveBest(key, score); }, [done, score, key]);

  const tap = (idx: number) => {
    if (picked.includes(idx)) return;
    const next = [...picked, idx];
    setPicked(next);
    if (next.length === letters.length) {
      const attempt = next.map((n) => letters[n]).join("");
      if (attempt === current.word) {
        setScore((s) => s + (hintUsed ? 10 : 20));
        setTimeout(() => { setPicked([]); setHintUsed(false); setI((n) => n + 1); }, 500);
      } else {
        setWrong(true);
        setTimeout(() => { setWrong(false); setPicked([]); }, 800);
      }
    }
  };

  if (done) return <EndCard title="Selesai!" score={score} best={loadBest(key)} extra={`${words.length} kata`} />;
  return (
    <div className="grid gap-3">
      <div className="flex justify-between rounded-2xl border-2 border-border bg-card px-3 py-2 text-sm font-semibold"><span>Kata {i + 1}/{words.length}</span><span>Skor {score}</span></div>
      <div className="rounded-3xl border-2 border-border bg-card p-4 text-center shadow-card-rpg">
        <p className="text-sm text-muted-foreground">Petunjuk: {current.hint}</p>
        <div className={cn("mt-3 flex min-h-14 flex-wrap justify-center gap-1.5", wrong && "animate-pulse")}>
          {current.word.split("").map((_, n) => (
            <span key={n} className={cn("grid size-10 place-items-center rounded-xl border-2 font-display text-lg font-bold", picked[n] !== undefined ? (wrong ? "border-destructive bg-destructive/10" : "border-primary bg-primary/10") : "border-dashed border-border")}>
              {picked[n] !== undefined ? letters[picked[n]] : ""}
            </span>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {letters.map((l, n) => (
          <button key={n} type="button" disabled={picked.includes(n)} onClick={() => tap(n)} className="grid size-12 place-items-center rounded-xl border-2 border-border bg-muted/30 font-display text-xl font-bold hover:border-primary disabled:opacity-30">{l}</button>
        ))}
      </div>
      <div className="flex justify-center gap-2">
        <Button size="sm" variant="outline" onClick={() => setPicked((p) => p.slice(0, -1))} disabled={!picked.length}>Hapus huruf</Button>
        <Button size="sm" variant="outline" onClick={() => { setHintUsed(true); setPicked([]); }}>Lihat huruf pertama: {current.word[0]}</Button>
      </div>
    </div>
  );
}
