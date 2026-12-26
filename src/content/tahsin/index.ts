import { CHAPTERS_1_2, type Chapter } from "./content";
import { CHAPTERS_3_8 } from "./bab-3-8";
import { withExtra } from "./tambahan";

/** Semua pelajaran (materi inti + materi tambahan dan contoh bacaan). */
export const CHAPTERS: Chapter[] = withExtra([...CHAPTERS_1_2, ...CHAPTERS_3_8]);
