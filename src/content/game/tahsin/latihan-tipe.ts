export type Soal =
  | { k: "pg"; q: string; o: string[]; a: number }
  | { k: "bs"; q: string; a: boolean; w?: string }
  | { k: "isian"; q: string; a: string[] }
  | { k: "jodoh"; q: string; l: string[]; r: string[] } // r berada pada urutan benar; tampilan mengacak
  | { k: "uraian"; q: string; a: string };

export const pg = (q: string, o: string[], a: number): Soal => ({ k: "pg", q, o, a });
export const bs = (q: string, a: boolean, w?: string): Soal => ({ k: "bs", q, a, w });
export const is = (q: string, a: string[]): Soal => ({ k: "isian", q, a });
export const jd = (q: string, pairs: [string, string][]): Soal => ({ k: "jodoh", q, l: pairs.map((p) => p[0]), r: pairs.map((p) => p[1]) });
export const ur = (q: string, a: string): Soal => ({ k: "uraian", q, a });
