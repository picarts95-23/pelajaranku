import { useMemo, useState, type ComponentType } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Crown, RotateCcw, Trophy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DIFF_LABEL, SUBJECT_LIST, poolFor, type GameSubject } from "@/content/game/subjects";
import { useAuth } from "@/lib/auth-context";
import { BADGE_TIERS, MEDAL, playerLevel, fetchLeaderboard, fetchMyBadges, fetchMyStats, submitScore, tierFor } from "@/lib/game-api";
import { cn } from "@/lib/utils";
import { isMuted, setMuted } from "./game/common";
import type { Config, Finish, GameProps } from "./game/common";
import { Jalur } from "./game/jalur";
import { BenarSalah, Kilat, Monster } from "./game/modes1";
import { Kategori, Pasangan, TebakKata } from "./game/modes2";
import { Flashcard, SusunKata } from "./game/poki";
import { CariKata, LompatBatu, SusunPeribahasa } from "./game/puzzle";
import { Bar } from "./game/common";

type GameDef = { id: string; name: string; desc: string; emoji: string; gradient: string; needs: "mc" | "pairs" | "sorts" | "scrambles" | "words" | "cards"; unlock: number; bindoOnly?: boolean };
const GAMES: GameDef[] = [
  { id: "jalur", name: "Jalur Belajar", desc: "Jalur 20 tingkat: 3 nyawa, bintang, dan tingkat yang terbuka satu per satu.", emoji: "🗺️", gradient: "from-emerald-500 to-teal-600", needs: "mc", unlock: 1 },
  { id: "flashcard", name: "Kartu Hafalan", desc: "Kartu geser: kanan jika sudah tahu, kiri jika belum. Kartu sulit muncul lagi.", emoji: "🗂️", gradient: "from-teal-500 to-cyan-600", needs: "cards", unlock: 1 },
  { id: "kilat", name: "Kuis Kilat", desc: "Jawab cepat sebelum waktu habis. Makin beruntun, makin tinggi poin.", emoji: "⚡", gradient: "from-amber-400 to-orange-500", needs: "mc", unlock: 2 },
  { id: "pasangan", name: "Kartu Pasangan", desc: "Balik kartu dan cocokkan istilah dengan contohnya.", emoji: "🃏", gradient: "from-cyan-500 to-sky-600", needs: "pairs", unlock: 3 },
  { id: "lompat", name: "Lompat Batu", desc: "Bantu katak menyeberang sungai dengan memilih batu teratai berisi jawaban benar. Santai, tanpa batas waktu.", emoji: "🐸", gradient: "from-green-500 to-emerald-600", needs: "mc", unlock: 4 },
  { id: "susunkata", name: "Susun Kata", desc: "Geser jari di roda huruf untuk merangkai sinonim, antonim, dan istilah dari petunjuk.", emoji: "🔠", gradient: "from-yellow-500 to-amber-600", needs: "words", unlock: 5 },
  { id: "tebakkata", name: "Tebak Kata", desc: "Tebak istilah rahasia dalam 6 kesempatan, huruf hijau berarti tepat.", emoji: "🔤", gradient: "from-indigo-500 to-violet-600", needs: "scrambles", unlock: 6 },
  { id: "peribahasa", name: "Susun Peribahasa", desc: "Urutkan kata-kata acak menjadi peribahasa yang utuh berdasarkan maknanya.", emoji: "🧩", gradient: "from-orange-500 to-rose-500", needs: "cards", unlock: 7, bindoOnly: true },
  { id: "carikata", name: "Cari Kata", desc: "Temukan jawaban petunjuk yang tersembunyi di kotak huruf.", emoji: "🔎", gradient: "from-sky-500 to-blue-600", needs: "words", unlock: 8 },
  { id: "monster", name: "Duel Monster", desc: "Kalahkan 3 monster dengan jawaban benar. Jawaban benar berturut-turut menambah serangan!", emoji: "🐲", gradient: "from-fuchsia-500 to-purple-600", needs: "mc", unlock: 9 },
  { id: "kategori", name: "Tangkap Kategori", desc: "Masukkan tiap contoh ke kategori yang tepat secepat mungkin.", emoji: "🧺", gradient: "from-pink-500 to-rose-600", needs: "sorts", unlock: 10 },
  { id: "benarsalah", name: "Benar atau Salah", desc: "45 detik: tebak pernyataan benar atau salah sebanyak mungkin.", emoji: "✅", gradient: "from-sky-500 to-blue-600", needs: "mc", unlock: 10 },
];
const MC_ONLY = new Set(["jalur", "kilat", "monster", "lompat", "benarsalah"]);
const ARCADE = new Set<string>();
const RENDER: Record<string, ComponentType<GameProps & { progress?: Record<number, number> }>> = {
  jalur: Jalur, kilat: Kilat, monster: Monster, benarsalah: BenarSalah, lompat: LompatBatu,
  tebakkata: TebakKata, pasangan: Pasangan, kategori: Kategori, susunkata: SusunKata, flashcard: Flashcard, carikata: CariKata, peribahasa: SusunPeribahasa,
};

const LOCAL = "pelajaranku:game-path:";
const loadLocal = (uid: string): Record<string, Record<number, number>> => { try { return JSON.parse(localStorage.getItem(LOCAL + uid) ?? "{}"); } catch { return {}; } };

export function GameBelajar() {
  const { user, role } = useAuth();
  const qc = useQueryClient();
  const [tab, setTab] = useState<"main" | "rank">("main");
  const [subject, setSubject] = useState<GameSubject>(SUBJECT_LIST[0]);
  const [topic, setTopic] = useState("all");
  const [diff, setDiff] = useState(0);
  const [game, setGame] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  const [mute, setMute] = useState(isMuted());
  const [local, setLocal] = useState<Record<string, Record<number, number>>>(() => (user ? loadLocal(user.id) : {}));
  const isStudent = role === "siswa";

  const statsQ = useQuery({ queryKey: ["game-stats", user?.id], enabled: !!user && isStudent, queryFn: () => fetchMyStats(user!.id) });
  const pathKey = `${subject.id}:${topic}`;
  const progress = useMemo(() => {
    const merged: Record<number, number> = { ...(local[pathKey] ?? {}) };
    for (const [l, s] of Object.entries(statsQ.data?.path[pathKey] ?? {})) merged[+l] = Math.max(merged[+l] ?? 0, s);
    return merged;
  }, [local, statsQ.data, pathKey]);
  const total = Object.values(statsQ.data?.bySubject ?? {}).reduce((a, b) => a + b, 0);
  const lv = playerLevel(total);
  const myLevel = isStudent ? lv.level : 99;
  const cfg: Config = { subject, topic, diff };
  const poolInfo = poolFor(subject, topic, diff);

  const finish = async (f: Finish) => {
    if (f.level && f.stars && user) {
      const next = { ...local, [pathKey]: { ...(local[pathKey] ?? {}), [f.level]: Math.max(local[pathKey]?.[f.level] ?? 0, f.stars) } };
      setLocal(next);
      try { localStorage.setItem(LOCAL + user.id, JSON.stringify(next)); } catch { /* ignore */ }
    }
    if (!isStudent) { toast.info("Mode guru: skor tidak dicatat."); return; }
    const awarded = await submitScore({ mode: game!, subject: subject.id, topic, difficulty: diff, level: f.level, stars: f.stars, correct: f.correct, total: f.total, points: f.points });
    if (awarded === null) toast.error("Poin belum tersimpan. Minta guru menjalankan docs/game.sql di Supabase.");
    else if (awarded < f.points) toast.success(`+${awarded} poin game (batas harian mapel ini tercapai)`);
    else if (awarded > 0) toast.success(`+${awarded} poin game!`);
    qc.invalidateQueries({ queryKey: ["game-stats"] });
    qc.invalidateQueries({ queryKey: ["game-rank"] });
    qc.invalidateQueries({ queryKey: ["game-badges"] });
  };

  if (game) {
    const Comp = RENDER[game];
    const def = GAMES.find((g) => g.id === game)!;
    return (
      <div className="mx-auto grid max-w-2xl gap-4">
        <div className="flex items-center justify-between gap-2">
          <Button size="sm" variant="ghost" onClick={() => setGame(null)}><ArrowLeft className="size-4" /> Menu</Button>
          <span className="truncate text-sm font-semibold">{def.emoji} {def.name} · {subject.emoji} {subject.label}</span>
          <div className="flex gap-1"><Button size="sm" variant="ghost" aria-label="Suara" onClick={() => { setMuted(!mute); setMute(!mute); }}>{mute ? "🔇" : "🔊"}</Button>{game !== "jalur" && <Button size="sm" variant="outline" onClick={() => setRound((r) => r + 1)}><RotateCcw className="size-4" /> Ulang</Button>}</div>
        </div>
        <Comp key={round} cfg={cfg} onFinish={finish} onExit={() => setGame(null)} progress={progress} />
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-3xl gap-4">
      <div className="flex items-center gap-2">
        {(["main", "rank"] as const).map((t) => (
          <button key={t} type="button" onClick={() => setTab(t)} className={cn("flex-1 rounded-2xl border-2 border-b-4 px-3 py-2 font-display text-sm font-bold", tab === t ? "border-primary bg-primary/10 text-primary-ink" : "border-border bg-card")}>
            {t === "main" ? "🎮 Main" : "🏆 Peringkat & Lencana"}
          </button>
        ))}
      </div>
      {isStudent && (
        <div className="flex items-center justify-between rounded-2xl border-2 border-amber-400/50 bg-amber-400/10 px-4 py-2">
          <span className="flex items-center gap-2 font-display font-bold text-amber-700 dark:text-amber-300"><Trophy className="size-5" /> Poin Game</span>
          <span className="font-display text-xl font-bold">{statsQ.data ? total : statsQ.isError || statsQ.data === null ? "—" : "…"} {tierFor(total) && <span title={tierFor(total)!.name}>{tierFor(total)!.icon}</span>}</span>
        </div>
      )}
      {isStudent && (
        <div className="rounded-2xl border-2 border-primary/40 bg-primary/5 px-4 py-3">
          <div className="flex items-center justify-between font-display font-bold"><span>⭐ Tingkat pemain {lv.level}{lv.max ? " (maks)" : ""}</span><span className="text-xs font-normal text-muted-foreground">{lv.max ? "Semua permainan terbuka" : `${total}/${lv.to} poin ke tingkat ${lv.level + 1}`}</span></div>
          {!lv.max && <div className="mt-2"><Bar value={total - lv.from} max={(lv.to ?? 1) - lv.from} className="bg-primary" /></div>}
          {!lv.max && (() => { const nx = GAMES.filter((g) => g.unlock === lv.level + 1); return nx.length ? <p className="mt-1.5 text-xs text-muted-foreground">Tingkat berikutnya membuka: {nx.map((g) => `${g.emoji} ${g.name}`).join(", ")}</p> : null; })()}
        </div>
      )}
      {tab === "rank" ? <Rank subjectId={subject.id} setSubject={setSubject} /> : (
        <>
          <section className="grid gap-3 rounded-3xl border-2 border-border bg-card p-3.5 shadow-card-rpg sm:p-5">
            <div>
              <div className="mb-2 font-display text-sm font-bold">Mata pelajaran</div>
              <div className="flex flex-wrap gap-2">
                {SUBJECT_LIST.map((s) => (
                  <button key={s.id} type="button" onClick={() => { setSubject(s); setTopic("all"); }} aria-pressed={subject.id === s.id}
                    className={cn("rounded-2xl border-2 border-b-4 px-3 py-1.5 font-display text-sm font-bold", subject.id === s.id ? "border-primary bg-primary/10 text-primary-ink" : "border-border bg-muted/30")}>
                    {s.emoji} {s.label}{statsQ.data?.bySubject[s.id] ? <span className="ml-1 text-xs text-amber-600">· {statsQ.data.bySubject[s.id]}</span> : null}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <div className="mb-1 font-display text-sm font-bold">Cakupan materi / bab</div>
                <Select value={topic} onValueChange={setTopic}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua materi</SelectItem>
                    {subject.topics.map((t) => <SelectItem key={t.id} value={t.id}>{t.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <div className="mb-1 font-display text-sm font-bold">Tingkat kesulitan</div>
                <div className="flex gap-1.5">
                  {[0, 1, 2, 3].map((d) => (
                    <button key={d} type="button" onClick={() => setDiff(d)} className={cn("flex-1 rounded-xl border-2 px-1 py-1.5 text-xs font-bold", diff === d ? "border-primary bg-primary/10 text-primary-ink" : "border-border bg-muted/30")}>
                      {d === 0 ? "Semua" : DIFF_LABEL[d]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              {poolInfo.relaxed ? "Soal untuk pilihan ini masih sedikit, sebagian soal diambil dari materi/tingkat lain. " : ""}
              Tersedia {poolInfo.pool.length} soal. Tingkat sulit memberi poin lebih besar (x1,25 sedang, x1,5 sulit). Jalur Belajar mengatur tingkat sendiri menurut level.
            </p>
          </section>
          <div className="grid gap-3 sm:grid-cols-2">
            {GAMES.map((g) => {
              const locked = g.unlock > myLevel;
              const hasContent = g.bindoOnly && subject.id !== "bindo" ? 0 : g.needs === "mc" ? 1 : subject[g.needs].length >= (g.needs === "pairs" ? 4 : 1) ? 1 : 0;
              const n = hasContent && !locked ? 1 : 0;
              const lvl = g.id === "jalur" ? Object.values(progress).filter((s) => s > 0).length : 0;
              return (
                <button key={g.id} type="button" disabled={!n} onClick={() => { setGame(g.id); setRound((r) => r + 1); }}
                  className={cn("group overflow-hidden rounded-3xl border-2 border-border bg-card text-left shadow-card-rpg transition-all hover:-translate-y-0.5 hover:border-primary disabled:opacity-40", g.id === "jalur" && "sm:col-span-2")}>
                  <div className={cn("flex items-center gap-3 bg-gradient-to-r px-4 py-3 text-white", g.gradient)}>
                    <span className={cn("text-4xl drop-shadow", locked && "grayscale")}>{locked ? "🔒" : g.emoji}</span>
                    <div className="font-display text-lg font-bold">{g.name}</div>
                    {!locked && g.id === "jalur" && <span className="ml-auto rounded-full bg-white/25 px-2 py-0.5 text-xs font-bold">{lvl}/20 level</span>}
                    {ARCADE.has(g.id) && <span className="ml-auto rounded-full bg-white/25 px-2 py-0.5 text-[10px] font-bold">ARCADE</span>}
                    {MC_ONLY.has(g.id) && g.id !== "jalur" && !ARCADE.has(g.id) && <span className="ml-auto rounded-full bg-white/25 px-2 py-0.5 text-[10px] font-bold">materi & tingkat</span>}
                  </div>
                  <p className="px-4 py-3 text-xs text-muted-foreground sm:text-sm">{locked ? `🔒 Terbuka di tingkat pemain ${g.unlock}. Kumpulkan poin game untuk naik tingkat.` : hasContent ? g.desc : "Belum ada konten untuk mapel ini."}</p>
                </button>
              );
            })}
          </div>
          <p className="text-center text-xs text-muted-foreground">Poin game dicatat untuk siswa (maks. 600 poin per mapel per hari) dan tidak mengubah nilai rapor.</p>
        </>
      )}
    </div>
  );
}

function Rank({ subjectId, setSubject }: { subjectId: string; setSubject: (s: GameSubject) => void }) {
  const { user, role } = useAuth();
  const [scope, setScope] = useState<string>("*");
  const board = useQuery({ queryKey: ["game-rank", scope], queryFn: () => fetchLeaderboard(scope === "*" ? null : scope) });
  const badges = useQuery({ queryKey: ["game-badges", user?.id], enabled: !!user && role === "siswa", queryFn: fetchMyBadges });
  const stats = useQuery({ queryKey: ["game-stats", user?.id], enabled: !!user && role === "siswa", queryFn: () => fetchMyStats(user!.id) });
  const total = Object.values(stats.data?.bySubject ?? {}).reduce((a, b) => a + b, 0);
  void subjectId; void setSubject;
  const label = (s: string) => (s === "*" ? "Juara Umum" : SUBJECT_LIST.find((x) => x.id === s)?.label ?? s);
  const rows = board.data ?? [];

  return (
    <div className="grid gap-4">
      <section className="rounded-3xl border-2 border-border bg-card p-4 shadow-card-rpg">
        <div className="mb-2 font-display font-bold">Lencana Game saya</div>
        <div className="flex flex-wrap gap-2">
          {BADGE_TIERS.map((t) => {
            const earned = total >= t.min;
            return <div key={t.name} className={cn("rounded-2xl border-2 px-3 py-2 text-center", earned ? "border-amber-400 bg-amber-400/10" : "border-border opacity-50 grayscale")}><div className="text-2xl">{t.icon}</div><div className="text-xs font-bold">{t.name}</div><div className="text-[10px] text-muted-foreground">{t.min} poin</div></div>;
          })}
          {(badges.data ?? []).map((b) => (
            <div key={b.subject} className="rounded-2xl border-2 border-fuchsia-400 bg-fuchsia-400/10 px-3 py-2 text-center"><div className="text-2xl">{MEDAL[b.rank]}</div><div className="text-xs font-bold">Peringkat {b.rank}</div><div className="text-[10px] text-muted-foreground">{label(b.subject)}</div></div>
          ))}
        </div>
        {role === "siswa" && !(badges.data ?? []).length && <p className="mt-2 text-xs text-muted-foreground">Raih peringkat 1–3 di sebuah mapel untuk mendapat badge juara.</p>}
      </section>
      <div className="flex flex-wrap gap-2">
        {["*", ...SUBJECT_LIST.map((s) => s.id)].map((s) => (
          <button key={s} type="button" onClick={() => setScope(s)} className={cn("rounded-2xl border-2 px-3 py-1.5 text-sm font-bold", scope === s ? "border-primary bg-primary/10 text-primary-ink" : "border-border bg-card")}>{s === "*" ? "🌟 Semua mapel" : `${SUBJECT_LIST.find((x) => x.id === s)!.emoji} ${label(s)}`}</button>
        ))}
      </div>
      <section className="rounded-3xl border-2 border-border bg-card p-3 shadow-card-rpg">
        <div className="mb-2 flex items-center gap-2 font-display font-bold"><Crown className="size-5 text-amber-500" /> Peringkat {label(scope)}</div>
        {board.data === null ? <p className="p-3 text-sm text-muted-foreground">Peringkat belum aktif. Jalankan docs/game.sql di Supabase.</p>
          : !rows.length ? <p className="p-3 text-sm text-muted-foreground">Belum ada poin. Jadilah yang pertama bermain!</p>
          : <ol className="grid gap-1.5">
              {rows.slice(0, 20).map((r) => (
                <li key={r.user_id} className={cn("flex items-center gap-3 rounded-2xl px-3 py-2", r.user_id === user?.id ? "bg-primary/10 ring-2 ring-primary" : "bg-muted/40", r.rank <= 3 && "bg-amber-400/10")}>
                  <span className="w-8 text-center font-display text-lg font-bold">{MEDAL[r.rank] || r.rank}</span>
                  {r.avatar_url ? <img src={r.avatar_url} alt="" className="size-8 rounded-full object-cover" /> : <span className="grid size-8 place-items-center rounded-full bg-gradient-magic text-sm font-bold text-primary-foreground">{r.full_name?.[0] ?? "?"}</span>}
                  <span className="min-w-0 flex-1 truncate text-sm font-semibold">{r.full_name}</span>
                  <span className="text-right font-display font-bold">{r.total_points}<span className="block text-[10px] font-normal text-muted-foreground">{r.plays}x main</span></span>
                </li>
              ))}
            </ol>}
      </section>
    </div>
  );
}
