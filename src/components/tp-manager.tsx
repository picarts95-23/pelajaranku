import { useMemo, useState } from "react";
import { scopeToSemester, useSemester } from "@/lib/semester";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Plus, Save, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/integrations/supabase/client";
import { draftObjectives } from "@/lib/tp-ai.functions";

type Objective = { id: string; code: string; description: string; sort_order: number | null; class_id: string | null };

/**
 * Pembuatan dan pengeditan Tujuan Pembelajaran (TP).
 * Data memakai tabel learning_objectives yang sama dengan Rekap Nilai & TP,
 * sehingga TP lama tetap utuh; Rekap Nilai hanya menghubungkan nilai ke TP ini.
 */
export function TpManager() {
  const { user } = useAuth();
  const { semester, classIds } = useSemester();
  const qc = useQueryClient();
  const draftFn = useServerFn(draftObjectives);
  const [classId, setClassId] = useState("");
  const [subject, setSubject] = useState("");
  const [newTp, setNewTp] = useState({ code: "", description: "" });
  const [ai, setAi] = useState({ grade: "", topic: "", count: 5 });
  const [drafts, setDrafts] = useState<{ code: string; description: string }[]>([]);

  const { data: classes = [] } = useQuery({
    queryKey: ["classes-list", user?.id, semester], enabled: !!user,
    queryFn: async () => (await scopeToSemester(supabase.from("classes").select("id, name, subjects, subject"), classIds, "id").order("name")).data ?? [],
  });
  const { data: tpSubjects = [] } = useQuery({
    queryKey: ["tp-subjects", user?.id], enabled: !!user,
    queryFn: async () => ((await supabase.from("learning_objectives").select("subject")).data ?? []).map((r: any) => r.subject as string),
  });
  const subjects = useMemo(() => {
    const set = new Set<string>();
    const cls = classes.find((c) => c.id === classId);
    (cls?.subjects ?? []).forEach((s: string) => s && set.add(s));
    if (cls?.subject) set.add(cls.subject);
    tpSubjects.forEach((s) => s && set.add(s));
    return Array.from(set).sort();
  }, [classes, classId, tpSubjects]);
  const activeClass = classes.find((c) => c.id === classId);

  const { data: objectives = [] } = useQuery({
    queryKey: ["learning-objectives", subject, classId], enabled: !!subject && !!classId,
    queryFn: async () => {
      const { data, error } = await supabase.from("learning_objectives").select("id, code, description, sort_order, class_id").eq("subject", subject).or(`class_id.is.null,class_id.eq.${classId}`).order("sort_order");
      if (error) throw error;
      return (data ?? []) as Objective[];
    },
  });
  const invalidate = () => { qc.invalidateQueries({ queryKey: ["learning-objectives"] }); qc.invalidateQueries({ queryKey: ["tp-subjects"] }); };

  const addTps = useMutation({
    mutationFn: async (list: { code: string; description: string }[]) => {
      const base = objectives.length;
      const { error } = await supabase.from("learning_objectives").insert(list.map((o, i) => ({ teacher_id: user!.id, class_id: classId, subject, code: o.code.trim() || `TP${base + i + 1}`, description: o.description.trim(), sort_order: base + i })));
      if (error) throw error;
    },
    onSuccess: () => { toast.success("TP disimpan"); setNewTp({ code: "", description: "" }); setDrafts([]); invalidate(); },
    onError: (e: Error) => toast.error(e.message),
  });
  const updateTp = useMutation({
    mutationFn: async (o: { id: string; code: string; description: string }) => {
      const { error } = await supabase.from("learning_objectives").update({ code: o.code, description: o.description }).eq("id", o.id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("TP diperbarui"); invalidate(); },
    onError: (e: Error) => toast.error(e.message),
  });
  const deleteTp = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("learning_objectives").delete().eq("id", id); if (error) throw error; },
    onSuccess: () => { toast.success("TP dihapus"); invalidate(); },
    onError: (e: Error) => toast.error(e.message),
  });
  const genAi = useMutation({
    mutationFn: async () => {
      const r = await draftFn({ data: { subject, grade: ai.grade || activeClass?.name || "", topic: ai.topic, count: ai.count } });
      if (r.error) throw new Error(r.error);
      return r.objectives;
    },
    onSuccess: (list) => setDrafts(list.map((o, i) => ({ ...o, code: `TP${objectives.length + i + 1}` }))),
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">TP dibuat dan diedit di sini. Di menu Rekap Nilai & TP, tugas dan nilai manual tinggal dihubungkan ke TP yang sudah tersedia. TP lama tidak berubah.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="text-sm font-display font-semibold">Kelas</label>
          <Select value={classId} onValueChange={(v) => { setClassId(v); setSubject(""); }}>
            <SelectTrigger className="mt-1"><SelectValue placeholder="Pilih kelas" /></SelectTrigger>
            <SelectContent>{classes.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div>
          <label className="text-sm font-display font-semibold">Mata pelajaran</label>
          <Select value={subject} onValueChange={setSubject} disabled={!classId}>
            <SelectTrigger className="mt-1"><SelectValue placeholder="Pilih mapel" /></SelectTrigger>
            <SelectContent>{subjects.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </div>

      {!classId || !subject ? (
        <p className="rounded-2xl border-2 border-dashed border-border p-6 text-center text-sm text-muted-foreground">Pilih kelas dan mata pelajaran untuk mengelola TP.</p>
      ) : (
        <section className="space-y-3 rounded-2xl border-2 border-border bg-card p-4">
          <h2 className="font-display text-lg font-bold">Tujuan Pembelajaran · {subject}</h2>
          <div className="space-y-2">
            {objectives.map((o) => <TpRow key={o.id + o.code + o.description} o={o} onSave={(v) => updateTp.mutate(v)} onDelete={() => { if (window.confirm(`Hapus ${o.code}? Tugas yang terhubung ke TP ini akan kehilangan tautannya.`)) deleteTp.mutate(o.id); }} />)}
            {!objectives.length && <p className="text-sm text-muted-foreground">Belum ada TP. Tambahkan manual atau buat draft dengan AI.</p>}
          </div>
          <div className="grid gap-2 sm:grid-cols-[6rem_1fr_auto]">
            <Input placeholder={`TP${objectives.length + 1}`} value={newTp.code} onChange={(e) => setNewTp({ ...newTp, code: e.target.value })} aria-label="Kode TP" />
            <Input placeholder="Deskripsi TP" value={newTp.description} onChange={(e) => setNewTp({ ...newTp, description: e.target.value })} aria-label="Deskripsi TP" />
            <Button onClick={() => addTps.mutate([newTp])} disabled={!newTp.description.trim() || addTps.isPending}><Plus className="size-4" /> Tambah</Button>
          </div>
          <details className="rounded-xl border border-dashed border-border p-3">
            <summary className="cursor-pointer font-display font-semibold"><Sparkles className="mr-2 inline size-4 text-primary-ink" />Buat draft TP dengan AI</summary>
            <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_6rem]">
              <Input placeholder="Kelas/Fase (opsional)" value={ai.grade} onChange={(e) => setAi({ ...ai, grade: e.target.value })} />
              <Input type="number" min={1} max={10} value={ai.count} onChange={(e) => setAi({ ...ai, count: Number(e.target.value) })} aria-label="Jumlah TP" />
            </div>
            <Textarea className="mt-2" placeholder="Materi atau Capaian Pembelajaran (CP)" value={ai.topic} onChange={(e) => setAi({ ...ai, topic: e.target.value })} />
            <Button className="mt-2" variant="outline" onClick={() => genAi.mutate()} disabled={genAi.isPending}><Sparkles className="size-4" /> {genAi.isPending ? "Membuat..." : "Buat Draft TP"}</Button>
            {drafts.length > 0 && (
              <div className="mt-3 space-y-2">
                {drafts.map((d, i) => (
                  <div key={i} className="grid gap-2 sm:grid-cols-[6rem_1fr_auto]">
                    <Input value={d.code} onChange={(e) => setDrafts(drafts.map((x, j) => (j === i ? { ...x, code: e.target.value } : x)))} />
                    <Input value={d.description} onChange={(e) => setDrafts(drafts.map((x, j) => (j === i ? { ...x, description: e.target.value } : x)))} />
                    <Button size="icon" variant="ghost" aria-label="Buang draft" onClick={() => setDrafts(drafts.filter((_, j) => j !== i))}><Trash2 className="size-4 text-destructive" /></Button>
                  </div>
                ))}
                <Button onClick={() => addTps.mutate(drafts.filter((d) => d.description.trim()))}><Save className="size-4" /> Simpan Semua Draft</Button>
              </div>
            )}
          </details>
        </section>
      )}
    </div>
  );
}

function TpRow({ o, onSave, onDelete }: { o: Objective; onSave: (v: { id: string; code: string; description: string }) => void; onDelete: () => void }) {
  const [code, setCode] = useState(o.code);
  const [desc, setDesc] = useState(o.description);
  const dirty = code !== o.code || desc !== o.description;
  return (
    <div className="grid gap-2 sm:grid-cols-[6rem_1fr_auto_auto]">
      <Input value={code} onChange={(e) => setCode(e.target.value)} aria-label="Kode TP" />
      <Input value={desc} onChange={(e) => setDesc(e.target.value)} aria-label="Deskripsi TP" />
      <Button size="sm" variant="outline" disabled={!dirty || !desc.trim()} onClick={() => onSave({ id: o.id, code, description: desc })}><Save className="size-4" /> Simpan</Button>
      <Button size="icon" variant="ghost" aria-label="Hapus TP" onClick={onDelete}><Trash2 className="size-4 text-destructive" /></Button>
    </div>
  );
}
