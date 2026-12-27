import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";

/**
 * Semester aktif. Tiap kelas memiliki kolom `semester` (mis. "Semester 1", "Semester 2").
 * Halaman memfilter datanya lewat daftar id kelas pada semester aktif, sehingga
 * Semester 2 mulai dari kosong sementara data Semester 1 tetap utuh dan dapat dilihat kembali.
 *
 * Bila kolom semester belum ada di database (SQL belum dijalankan), `classIds` bernilai null
 * dan semua halaman bekerja seperti biasa tanpa filter.
 */
interface SemesterCtx {
  semester: string;
  setSemester: (s: string) => void;
  semesters: string[];
  /** id kelas pada semester aktif; null = filter tidak dipakai */
  classIds: string[] | null;
  ready: boolean;
}

const KEY = "pelajaranku:semester";
const Ctx = createContext<SemesterCtx>({ semester: "", setSemester: () => {}, semesters: [], classIds: null, ready: true });
export const useSemester = () => useContext(Ctx);

// Nilai terkini di luar React agar query di mana saja dapat memfilter tanpa hook tambahan.
let currentIds: string[] | null = null;

/** Batasi query ke kelas pada semester aktif (baris tanpa kelas disembunyikan). */
export function scopeNow<Q extends { in: (col: string, vals: string[]) => Q }>(query: Q, column = "class_id"): Q {
  return currentIds ? query.in(column, currentIds) : query;
}
/** Sama, tetapi baris tanpa kelas (pengumuman/acara umum) tetap tampil. */
export function scopeNowOrGlobal<Q extends { or: (filter: string) => Q }>(query: Q, column = "class_id"): Q {
  return currentIds ? query.or(`${column}.is.null,${column}.in.(${currentIds.join(",")})`) : query;
}

/** Membatasi query ke kelas pada semester aktif. */
export function scopeToSemester<Q extends { in: (col: string, vals: string[]) => Q }>(query: Q, classIds: string[] | null, column = "class_id"): Q {
  return classIds ? query.in(column, classIds) : query;
}

export function SemesterProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [chosen, setChosen] = useState<string>(() => {
    try { return localStorage.getItem(KEY) ?? ""; } catch { return ""; }
  });

  const { data, isFetched } = useQuery({
    queryKey: ["semester-classes", user?.id], enabled: !!user, staleTime: 60_000,
    queryFn: async () => {
      const { data, error } = await (supabase as any).from("classes").select("id, semester");
      if (error) return null; // kolom belum ada
      return (data ?? []) as { id: string; semester: string | null }[];
    },
  });

  const semesters = useMemo(() => {
    const set = new Set<string>();
    (data ?? []).forEach((c) => set.add(c.semester || "Semester 1"));
    return Array.from(set).sort((a, b) => a.localeCompare(b, "id", { numeric: true }));
  }, [data]);

  const semester = chosen && semesters.includes(chosen) ? chosen : semesters[semesters.length - 1] ?? "";
  const setSemester = useCallback((s: string) => {
    setChosen(s);
    try { localStorage.setItem(KEY, s); } catch { /* ignore */ }
  }, []);
  useEffect(() => { if (chosen && semesters.length && !semesters.includes(chosen)) setChosen(""); }, [chosen, semesters]);

  const classIds = useMemo(() => (data ? data.filter((c) => (c.semester || "Semester 1") === semester).map((c) => c.id) : null), [data, semester]);
  const qc = useQueryClient();
  const sig = classIds ? classIds.join(",") : "none";
  useEffect(() => {
    const changed = (currentIds ? currentIds.join(",") : "none") !== sig;
    currentIds = classIds;
    if (changed) qc.invalidateQueries({ predicate: (q) => q.queryKey[0] !== "semester-classes" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig]);
  const value = useMemo(() => ({ semester, setSemester, semesters, classIds, ready: !user || isFetched }), [semester, setSemester, semesters, classIds, user, isFetched]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Pemilih semester kecil untuk bilah atas. Hanya tampil bila ada lebih dari satu semester. */
export function SemesterSwitch() {
  const { semester, setSemester, semesters } = useSemester();
  if (semesters.length < 1) return null;
  return (
    <select
      value={semester}
      onChange={(e) => setSemester(e.target.value)}
      aria-label="Semester aktif"
      className="h-9 max-w-[8.5rem] rounded-xl border-2 border-border bg-card px-2 text-xs font-display font-bold sm:text-sm"
    >
      {semesters.map((s) => <option key={s} value={s}>{s}</option>)}
    </select>
  );
}

/** Pilihan semester yang terlihat jelas di bagian atas halaman (TP, rekap nilai, tugas, dll). */
export function SemesterBar() {
  const { semester, setSemester, semesters } = useSemester();
  if (!semesters.length) return null;
  const next = `Semester ${semesters.length + 1}`;
  return (
    <div className="mb-4 flex flex-wrap items-center gap-2 rounded-2xl border-2 border-border bg-card px-3 py-2" role="group" aria-label="Pilih semester">
      <span className="font-display text-xs font-bold text-muted-foreground sm:text-sm">📅 Data semester:</span>
      {semesters.map((s) => (
        <button key={s} type="button" onClick={() => setSemester(s)} aria-pressed={s === semester}
          className={`rounded-xl border-2 px-3 py-1 font-display text-xs font-bold sm:text-sm ${s === semester ? "border-primary bg-primary/10 text-primary-ink" : "border-border bg-muted/30 hover:border-primary"}`}>
          {s}
        </button>
      ))}
      {semesters.length < 2 && (
        <span className="rounded-xl border-2 border-dashed border-border px-3 py-1 text-xs text-muted-foreground" title="Dibuat oleh guru dengan mulai-semester-2.sql">{next} belum dibuat</span>
      )}
    </div>
  );
}
