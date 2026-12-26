// Bank soal latihan: 30 soal per pelajaran (bentuk: pilihan ganda, benar/salah, isian singkat, menjodohkan, uraian).
// Latihan ditampilkan di bagian terpisah pada akhir modul, lengkap dengan kunci jawaban.
import { SOAL_A } from "./latihan-a";
import { SOAL_B } from "./latihan-b";
import type { Soal } from "./latihan-tipe";

export type { Soal } from "./latihan-tipe";
export const LATIHAN: Record<string, Soal[]> = { ...SOAL_A, ...SOAL_B };

/** Normalisasi jawaban isian: huruf kecil, tanpa harakat Arab, tanpa spasi/tanda baca. */
export const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
    .replace(/[^\p{L}\p{N}]/gu, "");

export const isiBenar = (s: Extract<Soal, { k: "isian" }>, jawab: string) => s.a.some((x) => norm(x) === norm(jawab));

export const JENIS_LABEL: Record<Soal["k"], string> = {
  pg: "Pilihan ganda",
  bs: "Benar / Salah",
  isian: "Isian singkat",
  jodoh: "Menjodohkan",
  uraian: "Uraian / praktik",
};
