import { supabase } from "@/integrations/supabase/client";

const db = supabase as any;

export type GameResult = {
  mode: string; subject: string; topic: string; difficulty: number;
  level?: number; stars?: number; correct: number; total: number; points: number;
};
export type Ranked = { rank: number; user_id: string; full_name: string; avatar_url: string | null; character_key: string | null; total_points: number; plays: number };
export type GameBadge = { subject: string; rank: number; total_points: number };

/** Simpan skor. Mengembalikan poin yang benar-benar dicatat, atau null bila SQL game belum dijalankan. */
export async function submitScore(r: GameResult): Promise<number | null> {
  const { data, error } = await db.rpc("submit_game_score", {
    p_subject: r.subject, p_mode: r.mode, p_topic: r.topic, p_difficulty: r.difficulty,
    p_level: r.level ?? null, p_stars: r.stars ?? null, p_correct: r.correct, p_total: r.total, p_points: Math.round(r.points),
  });
  if (error) return null;
  return Number(data ?? 0);
}

export async function fetchLeaderboard(subject: string | null): Promise<Ranked[] | null> {
  const { data, error } = await db.rpc("game_leaderboard", { p_subject: subject });
  if (error) return null;
  return ((data ?? []) as any[]).map((r) => ({ ...r, rank: Number(r.rank), total_points: Number(r.total_points), plays: Number(r.plays) }));
}

export async function fetchMyBadges(): Promise<GameBadge[]> {
  const { data, error } = await db.rpc("game_my_badges");
  if (error) return [];
  return ((data ?? []) as any[]).map((r) => ({ subject: r.subject, rank: Number(r.rank), total_points: Number(r.total_points) }));
}

/** Poin saya per mapel + progres Jalur Belajar (bintang tertinggi per level). */
export async function fetchMyStats(userId: string): Promise<{ bySubject: Record<string, number>; path: Record<string, Record<number, number>> } | null> {
  const { data, error } = await db.from("game_scores").select("subject, mode, topic, level, stars, points").eq("user_id", userId).limit(5000);
  if (error) return null;
  const bySubject: Record<string, number> = {};
  const path: Record<string, Record<number, number>> = {};
  for (const r of (data ?? []) as any[]) {
    bySubject[r.subject] = (bySubject[r.subject] ?? 0) + r.points;
    if (r.mode === "jalur" && r.level) {
      const k = `${r.subject}:${r.topic}`;
      path[k] ??= {};
      path[k][r.level] = Math.max(path[k][r.level] ?? 0, r.stars ?? 0);
    }
  }
  return { bySubject, path };
}

export const BADGE_TIERS = [
  { min: 2500, name: "Legenda Permainan", icon: "👑" },
  { min: 1000, name: "Juara Emas", icon: "🥇" },
  { min: 500, name: "Pemain Perak", icon: "🥈" },
  { min: 100, name: "Pemain Perunggu", icon: "🥉" },
];
export const tierFor = (points: number) => BADGE_TIERS.find((t) => points >= t.min) ?? null;
export const MEDAL = ["", "🥇", "🥈", "🥉"];

/** Tingkat pemain dari total poin game. Tiap level baru membuka game baru. */
export const LEVEL_POINTS = [0, 60, 150, 300, 500, 800, 1200, 1700, 2300, 3000];
export function playerLevel(points: number) {
  let lv = 1;
  LEVEL_POINTS.forEach((p, i) => { if (points >= p) lv = i + 1; });
  const from = LEVEL_POINTS[lv - 1];
  const to = LEVEL_POINTS[lv] ?? null;
  return { level: lv, from, to, max: to === null };
}
