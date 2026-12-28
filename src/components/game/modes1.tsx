import { useCallback, useEffect, useMemo, useState } from "react";
import { Timer } from "lucide-react";
import { cn } from "@/lib/utils";
import { poolFor } from "@/content/game/subjects";
import { Bar, FinishCard, Hearts, Option, Panel, T, pick, pts, useOnce, useTicker, type GameProps, type Ready } from "./common";

const usePool = (cfg: GameProps["cfg"], n: number) =>
  useMemo(() => pick(poolFor(cfg.subject, cfg.topic, cfg.diff).pool, n), [cfg, n]);
const timeFor = (diff: number) => (diff === 3 ? 10 : diff === 2 ? 12 : 15);

/* ---------- Kuis Kilat ---------- */
export function Kilat({ cfg, onFinish, onExit }: GameProps) {
  const qs = usePool(cfg, 12);
  const TIME = timeFor(cfg.diff);
  const [i, setI] = useState(0);
  const [lives, setLives] = useState(3);
  const [correct, setCorrect] = useState(0);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  const [bonus, setBonus] = useState(0);
  const [left, setLeft] = useState(TIME);
  const [picked, setPicked] = useState<number | null>(null);
  const done = lives <= 0 || i >= qs.length;
  const points = pts(correct * 7 + bonus + best * 2, cfg);
  useOnce(done, () => onFinish({ correct, total: Math.min(i, qs.length), points }));

  const settle = useCallback((choice: number | null) => {
    if (picked !== null) return;
    const ok = choice === qs[i].a;
    setPicked(choice ?? -1);
    if (ok) { setCorrect((c) => c + 1); setBonus((b) => b + Math.round(left / 3)); setStreak((s) => { setBest((m) => Math.max(m, s + 1)); return s + 1; }); }
    else { setLives((l) => l - 1); setStreak(0); }
    setTimeout(() => { setPicked(null); setLeft(TIME); setI((n) => n + 1); }, 900);
  }, [picked, qs, i, left, TIME]);

  useEffect(() => {
    if (done || picked !== null) return;
    if (left <= 0) { settle(null); return; }
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
  }, [left, done, picked, settle]);

  if (done) return <FinishCard title={lives <= 0 ? "Nyawa habis!" : "Selesai!"} emoji={lives <= 0 ? "💥" : "⚡"} points={points} lines={[`${correct} benar dari ${Math.min(i, qs.length)} soal`, `Beruntun terbaik: ${best}`]} onDone={onExit} />;
  const q = qs[i];
  return (
    <div className="grid gap-3">
      <Panel className="flex items-center justify-between py-2 text-sm font-semibold">
        <span>Soal {i + 1}/{qs.length}</span>
        <span className="flex items-center gap-1"><Timer className="size-4" /><span className={left <= 5 ? "text-rose-500" : ""}>{left}s</span></span>
        <Hearts lives={lives} />
        <span>{streak > 1 ? `🔥${streak}` : ""}</span>
      </Panel>
      <Bar value={left} max={TIME} className={left <= 5 ? "bg-rose-500" : "bg-primary"} />
      <Panel><p className="font-display text-lg font-bold leading-snug"><T s={q.q} /></p></Panel>
      <div className="grid gap-2 sm:grid-cols-2">
        {q.o.map((o, k) => <Option key={k} text={o} disabled={picked !== null} onClick={() => settle(k)} state={picked === null ? undefined : k === q.a ? "right" : k === picked ? "wrong" : "dim"} />)}
      </div>
    </div>
  );
}

/* ---------- Benar / Salah Cepat ---------- */
type Stmt = { q: string; shown: string; truth: boolean };
export function BenarSalah({ cfg, onFinish, onExit }: GameProps) {
  const DUR = 45;
  const stmts = useMemo<Stmt[]>(() => pick(poolFor(cfg.subject, cfg.topic, cfg.diff).pool, 40).map((r: Ready) => {
    const truth = Math.random() < 0.5;
    const wrongs = r.o.map((_, k) => k).filter((k) => k !== r.a);
    return { q: r.q, truth, shown: r.o[truth ? r.a : wrongs[Math.floor(Math.random() * wrongs.length)]] };
  }), [cfg]);
  const [i, setI] = useState(0);
  const [left, setLeft] = useState(DUR);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [streak, setStreak] = useState(0);
  const [flash, setFlash] = useState<null | boolean>(null);
  const done = left <= 0 || i >= stmts.length;
  const points = pts(correct * 4 - wrong * 2, cfg);
  useOnce(done, () => onFinish({ correct, total: correct + wrong, points }));
  useTicker(1000, !done, () => setLeft((l) => l - 1));
  if (done) return <FinishCard title="Waktu habis!" emoji="⏱️" points={points} lines={[`${correct} benar, ${wrong} salah`]} onDone={onExit} />;
  const s = stmts[i];
  const answer = (v: boolean) => {
    const ok = v === s.truth;
    setFlash(ok);
    if (ok) { setCorrect((c) => c + 1); setStreak((x) => x + 1); } else { setWrong((w) => w + 1); setStreak(0); }
    setTimeout(() => setFlash(null), 250);
    setI((n) => n + 1);
  };
  return (
    <div className="grid gap-3">
      <Panel className="flex items-center justify-between py-2 text-sm font-semibold"><span>✔ {correct}</span><span className="flex items-center gap-1"><Timer className="size-4" /> <b className={left <= 10 ? "text-rose-500" : ""}>{left}s</b></span><span>{streak > 1 ? `🔥${streak}` : `✘ ${wrong}`}</span></Panel>
      <Bar value={left} max={DUR} className={left <= 10 ? "bg-rose-500" : "bg-sky-500"} />
      <Panel className={cn("transition-colors", flash === true && "border-emerald-500 bg-emerald-500/15", flash === false && "border-rose-500 bg-rose-500/15")}>
        <div className="text-xs font-bold uppercase tracking-wide text-sky-600">Benar atau salah?</div>
        <p className="mt-1 font-display text-lg font-bold"><T s={s.q} /></p>
        <div className="mt-3 rounded-2xl bg-muted/50 p-4 text-center font-display text-2xl font-bold"><T s={s.shown} /></div>
      </Panel>
      <div className="grid grid-cols-2 gap-3">
        <button type="button" onClick={() => answer(true)} className="rounded-2xl border-b-4 border-emerald-700 bg-emerald-500 py-5 font-display text-xl font-bold text-white active:translate-y-0.5 active:border-b-2">✔ BENAR</button>
        <button type="button" onClick={() => answer(false)} className="rounded-2xl border-b-4 border-rose-700 bg-rose-500 py-5 font-display text-xl font-bold text-white active:translate-y-0.5 active:border-b-2">✘ SALAH</button>
      </div>
    </div>
  );
}

/* ---------- Duel Monster ---------- */
const MONSTERS = [{ e: "👾", name: "Slime Lupa", hp: 60 }, { e: "🐲", name: "Naga Typo", hp: 80 }, { e: "👹", name: "Raja Salah Kaprah", hp: 100 }];
export function Monster({ cfg, onFinish, onExit }: GameProps) {
  const qs = usePool(cfg, 30);
  const TIME = timeFor(cfg.diff) + 3;
  const [m, setM] = useState(0);
  const [hp, setHp] = useState(MONSTERS[0].hp);
  const [lives, setLives] = useState(3);
  const [i, setI] = useState(0);
  const [combo, setCombo] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [defeated, setDefeated] = useState(0);
  const [left, setLeft] = useState(TIME);
  const [picked, setPicked] = useState<number | null>(null);
  const [hit, setHit] = useState<"" | "monster" | "player">("");
  const won = defeated >= MONSTERS.length;
  const done = lives <= 0 || won || i >= qs.length;
  const points = pts(defeated * 30 + correct * 3 + (won ? lives * 5 : 0), cfg);
  useOnce(done, () => onFinish({ correct, total: i, points }));

  const settle = useCallback((choice: number | null) => {
    if (picked !== null) return;
    const ok = choice === qs[i].a;
    setPicked(choice ?? -1);
    if (ok) {
      const dmg = 20 + (combo >= 2 ? 10 : 0);
      setCorrect((c) => c + 1); setCombo((c) => c + 1); setHit("monster");
      const nh = hp - dmg;
      setHp(Math.max(0, nh));
      if (nh <= 0) setTimeout(() => { setDefeated((d) => d + 1); if (m + 1 < MONSTERS.length) { setM(m + 1); setHp(MONSTERS[m + 1].hp); } }, 700);
    } else { setLives((l) => l - 1); setCombo(0); setHit("player"); }
    setTimeout(() => { setPicked(null); setHit(""); setLeft(TIME); setI((n) => n + 1); }, 1000);
  }, [picked, qs, i, combo, hp, m, TIME]);

  useEffect(() => {
    if (done || picked !== null) return;
    if (left <= 0) { settle(null); return; }
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
  }, [left, done, picked, settle]);

  if (done) return <FinishCard title={won ? "Semua monster kalah!" : lives <= 0 ? "Kamu dikalahkan!" : "Soal habis!"} emoji={won ? "🏆" : "🛡️"} points={points} lines={[`${defeated}/${MONSTERS.length} monster dikalahkan`, `${correct} jawaban benar`]} onDone={onExit} />;
  const mon = MONSTERS[Math.min(m, MONSTERS.length - 1)];
  const q = qs[i];
  return (
    <div className="grid gap-3">
      <Panel className="bg-gradient-to-b from-indigo-500/15 to-card">
        <div className="flex items-center justify-between text-sm font-bold"><span>{mon.name}</span><span className="text-xs text-muted-foreground">Monster {m + 1}/{MONSTERS.length}</span></div>
        <div className={cn("my-2 text-center text-7xl transition", hit === "monster" && "animate-bounce opacity-60", picked === null && "animate-pulse")}>{mon.e}</div>
        <Bar value={hp} max={mon.hp} className="bg-rose-500" />
        <div className="mt-2 flex items-center justify-between text-sm"><span className={cn(hit === "player" && "animate-pulse text-rose-500")}>🧙 Kamu</span><Hearts lives={lives} /><span className="flex items-center gap-1"><Timer className="size-4" />{left}s</span></div>
        {combo >= 2 && <div className="mt-1 text-center text-xs font-bold text-orange-500">🔥 Benar {combo} kali berturut-turut! Serangan +10</div>}
      </Panel>
      <Panel><p className="font-display text-lg font-bold leading-snug"><T s={q.q} /></p></Panel>
      <div className="grid gap-2 sm:grid-cols-2">
        {q.o.map((o, k) => <Option key={k} text={o} disabled={picked !== null} onClick={() => settle(k)} state={picked === null ? undefined : k === q.a ? "right" : k === picked ? "wrong" : "dim"} />)}
      </div>
    </div>
  );
}

/* ---------- Balapan ---------- */
const FINISH = 10;
const BOTS = [{ n: "Si Kilat", e: "🚙", c: "bg-amber-400" }, { n: "Si Gesit", e: "🚕", c: "bg-sky-400" }];
export function Balap({ cfg, onFinish, onExit }: GameProps) {
  const qs = usePool(cfg, 16);
  const TIME = timeFor(cfg.diff);
  const rate = cfg.diff === 3 ? 0.17 : cfg.diff === 2 ? 0.14 : 0.11;
  const [pos, setPos] = useState([0, 0, 0]); // kamu, bot1, bot2
  const [i, setI] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [left, setLeft] = useState(TIME);
  const [picked, setPicked] = useState<number | null>(null);
  const over = pos.some((p) => p >= FINISH) || i >= qs.length;
  const rank = 1 + pos.slice(1).filter((p) => p > pos[0]).length;
  const points = pts((rank === 1 ? 80 : rank === 2 ? 50 : 25) + correct * 3, cfg);
  useOnce(over, () => onFinish({ correct, total: i, points }));
  useTicker(800, !over, () => setPos((p) => [p[0], Math.min(FINISH, p[1] + rate * (0.6 + Math.random() * 0.9)), Math.min(FINISH, p[2] + rate * (0.6 + Math.random() * 0.9))]));

  const settle = useCallback((choice: number | null) => {
    if (picked !== null) return;
    const ok = choice === qs[i].a;
    setPicked(choice ?? -1);
    if (ok) { setCorrect((c) => c + 1); setPos((p) => [Math.min(FINISH, p[0] + 1), p[1], p[2]]); }
    setTimeout(() => { setPicked(null); setLeft(TIME); setI((n) => n + 1); }, 700);
  }, [picked, qs, i, TIME]);
  useEffect(() => {
    if (over || picked !== null) return;
    if (left <= 0) { settle(null); return; }
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
  }, [left, over, picked, settle]);

  const lanes = [{ n: "Kamu", e: "🏎️", c: "bg-emerald-500" }, ...BOTS];
  if (over) return <FinishCard title={rank === 1 ? "Juara 1! 🏁" : `Finis di posisi ${rank}`} emoji={rank === 1 ? "🏆" : rank === 2 ? "🥈" : "🥉"} points={points} lines={[`${correct} jawaban benar`]} onDone={onExit} />;
  const q = qs[i];
  return (
    <div className="grid gap-3">
      <Panel className="space-y-2 bg-gradient-to-b from-slate-500/10 to-card p-3">
        {lanes.map((l, n) => (
          <div key={l.n} className="relative h-10 overflow-hidden rounded-xl bg-slate-700/80">
            <div className="absolute inset-y-1/2 left-0 right-0 border-t-2 border-dashed border-white/30" />
            <div className="absolute right-0 top-0 h-full w-3 bg-[repeating-conic-gradient(#fff_0_25%,#111_0_50%)] bg-[length:8px_8px]" />
            <div className={cn("absolute top-1/2 -translate-y-1/2 text-2xl transition-all duration-700", n === 0 && "drop-shadow-[0_0_6px_rgba(16,185,129,0.9)]")} style={{ left: `calc(${(pos[n] / FINISH) * 88}% )` }}>{l.e}</div>
            <span className="absolute left-1 top-0 text-[10px] font-bold text-white/70">{l.n}</span>
          </div>
        ))}
        <div className="flex justify-between text-xs font-semibold"><span>Posisi: {rank}/3</span><span className="flex items-center gap-1"><Timer className="size-3.5" />{left}s</span></div>
      </Panel>
      <Panel><p className="font-display text-lg font-bold leading-snug"><T s={q.q} /></p></Panel>
      <div className="grid gap-2 sm:grid-cols-2">
        {q.o.map((o, k) => <Option key={k} text={o} disabled={picked !== null} onClick={() => settle(k)} state={picked === null ? undefined : k === q.a ? "right" : k === picked ? "wrong" : "dim"} />)}
      </div>
      <p className="text-center text-xs text-muted-foreground">Jawab benar untuk memajukan mobilmu. Lawan terus melaju!</p>
    </div>
  );
}
