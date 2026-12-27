import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useSemester } from "@/lib/semester";

export type ScopedObjective = {
  id: string; code: string; description: string; sort_order: number | null;
  class_id: string | null; indicators: string[]; semester: string | null;
};

/** TP berlaku pada semester aktif bila tidak ditandai (null) atau tandanya sama. */
export const semesterOk = (o: { semester?: string | null }, semester: string) => !o.semester || !semester || o.semester === semester;

/** Id kelas "saudara": kelas dengan nama & guru yang sama pada semester lain (hasil Mulai Semester 2). */
export async function siblingClassIds(classIds: string[]): Promise<string[]> {
  if (!classIds.length) return [];
  const { data } = await (supabase as any).from("classes").select("id, name, teacher_id");
  const rows = (data ?? []) as { id: string; name: string; teacher_id: string }[];
  const keys = new Set(rows.filter((r) => classIds.includes(r.id)).map((r) => `${r.teacher_id}|${r.name}`));
  const ids = new Set(classIds);
  rows.forEach((r) => { if (keys.has(`${r.teacher_id}|${r.name}`)) ids.add(r.id); });
  return Array.from(ids);
}

/** Ambil TP mapel+kelas, termasuk TP yang dibuat di kelas semester lain, difilter menurut semester aktif. */
export async function fetchObjectives(subject: string, classId: string, semester: string | null, all = false): Promise<ScopedObjective[]> {
  const ids = await siblingClassIds([classId]);
  const q = (cols: string) => supabase.from("learning_objectives").select(cols).eq("subject", subject).or(`class_id.is.null,class_id.in.(${ids.join(",")})`).order("sort_order");
  let res: any = await q("id, code, description, sort_order, class_id, indicators, semester");
  if (res.error) res = await q("id, code, description, sort_order, class_id, indicators");
  if (res.error) res = await q("id, code, description, sort_order, class_id");
  if (res.error) throw res.error;
  const list = ((res.data ?? []) as any[]).map((r) => ({ ...r, indicators: r.indicators ?? [], semester: r.semester ?? null })) as ScopedObjective[];
  return all || !semester ? list : list.filter((o) => semesterOk(o, semester));
}

/** Hook TP terfilter semester aktif (kunci query khusus agar tidak bentrok). */
export function useScopedObjectives(subject: string, classId: string) {
  const { semester } = useSemester();
  return useQuery({
    queryKey: ["learning-objectives", "scoped", subject, classId, semester], enabled: !!subject && !!classId,
    queryFn: () => fetchObjectives(subject, classId, semester),
  });
}
