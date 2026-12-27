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
import { fetchObjectives, type ScopedObjective } from "@/lib/objectives";
import { draftObjectives } from "@/lib/tp-ai.functions";

type Objective = { id: string; code: string; description: string; sort_order: number | null; class_id: string | null; indicators: string[]; semester: string | null };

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
  const [newKey, setNewKey] = useState(0);
  const [showAll, setShowAll] = useState(false);
  const [ai, setAi] = useState({ grade: "", topic: "", count: 5 });
  const [drafts, setDrafts] = useState<{ code: string; description: string }[]>([]);

  const { data: classes = [] } = useQuery({
    queryKey: ["tp-classes", user?.id, semester], enabled: !!user,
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
    queryKey: ["learning-objectives", "tp-manager", subject, classId, semester, showAll], enabled: !!subject && !!classId,
    queryFn: async () => (await fetchObjectives(subject, classId, semester, showAll)) as Objective[],
  });
  const invalidate = () => { qc.invalidateQueries({ queryKey: ["learning-objectives"] }); qc.invalidateQueries({ queryKey: ["tp-subjects"] }); };

  const addTps = useMutation({
    mutationFn: async (list: { code: string; description: string; indicators?: string[]; semester?: string }[]) => {
      const base = objectives.length;
      const rows = list.map((o, i) => {
        const r: any = { teacher_id: user!.id, class_id: classId, subject, code: o.code.trim() || `TP${base + i + 1}`, description: o.description.trim(), sort_order: base + i };
        if (o.semester ?? semester) r.semester = o.semester ?? semester;
        if (o.indicators?.length) r.indicators = o.indicators.map((x) => x.trim()).filter(Boolean);
        return r;
      });
      const { error } = await supabase.from("learning_objectives").insert(rows);
      if (error) throw new Error(/semester/.test(error.message) ? SEM_ERR : error.message);
    },
    onSuccess: () => { toast.success("TP disimpan"); setNewKey((k) => k + 1); setDrafts([]); invalidate(); },
    onError: (e: Error) => toast.error(e.message),
  });
  const updateTp = useMutation({
    mutationFn: async (o: { id: string; code: string; description: string; indicators: string[]; semester: string }) => {
      const { error } = await supabase.from("learning_objectives").update({ code: o.code, description: o.description, indicators: o.indicators, semester: o.semester || null } as any).eq("id", o.id);
      if (error) throw new Error(/semester/.test(error.message) ? SEM_ERR : /indicators/.test(error.message) ? "Kolom IKTP belum ada. Jalankan docs/iktp.sql di Supabase SQL Editor." : error.message);
    },
    onSuccess: () => { toast.success("TP diperbarui"); invalidate(); },
    onError: (e: Error) => toast.error(e.message),
  });
  const tagAll = useMutation({
    mutationFn: async (sem: string) => {
      const ids = objectives.filter((o) => o.class_id).map((o) => o.id);
      if (!ids.length) return;
      const { error } = await supabase.from("learning_objectives").update({ semester: sem || null } as any).in("id", ids);
      if (error) throw new Error(/semester/.test(error.message) ? SEM_ERR : error.message);
    },
    onSuccess: () => { toast.success("Semester TP diperbarui"); invalidate(); },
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
          <div className="flex flex-wrap items-center gap-2 rounded-xl bg-muted/40 p-2 text-xs sm:text-sm">
            <span className="font-semibold">{showAll ? "Menampilkan TP semua semester." : `Menampilkan TP ${semester} (+ TP yang berlaku untuk semua semester).`}</span>
            <Button size="sm" variant="outline" onClick={() => setShowAll((v) => !v)}>{showAll ? `Hanya ${semester}` : "Tampilkan semua semester"}</Button>
            {objectives.length > 0 && (
              <span className="flex flex-wrap items-center gap-1">
                <span className="text-muted-foreground">Tandai semua TP di bawah:</span>
                {["Semester 1", "Semester 2", ""].map((x) => (
                  <Button key={x || "all"} size="sm" variant="ghost" disabled={tagAll.isPending}
                    onClick={() => { if (window.confirm(`Tandai ${objectives.filter((o) => o.class_id).length} TP di bawah sebagai "${x || "Semua semester"}"?`)) tagAll.mutate(x); }}>{x || "Semua semester"}</Button>
                ))}
              </span>
            )}
          </div>
          <div className="space-y-2">
            {objectives.map((o, i) => <TpRow key={o.id + o.code + o.description + (o.semester ?? "") + (o.indicators ?? []).join("|")} o={o} index={i} onSave={(v) => updateTp.mutate(v)} onDelete={() => { if (window.confirm(`Hapus ${o.code}? Tugas yang terhubung ke TP ini akan kehilangan tautannya.`)) deleteTp.mutate(o.id); }} />)}
            {!objectives.length && <p className="text-sm text-muted-foreground">Belum ada TP. Tambahkan manual atau buat draft dengan AI.</p>}
          </div>
          <div className="rounded-xl border-2 border-dashed border-border p-3">
            <div className="mb-2 font-display text-sm font-bold">Tambah TP baru</div>
            <TpEditor key={newKey} label={`TP ${objectives.length + 1}`} initial={{ code: "", description: "", indicators: [], semester }} saveLabel="Tambah TP" busy={addTps.isPending}
              onSave={(v) => addTps.mutate([v])} />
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

const IKTP_HINT = "Masukkan satu indikator pada setiap poin. Semua poin harus terisi dan akan tetap terpisah di RPM.";

type TpValue = { code: string; description: string; indicators: string[]; semester: string };
const SEM_ERR = "Kolom semester TP belum ada. Jalankan docs/tp-semester.sql di Supabase SQL Editor.";

/** Editor satu TP: kode, kalimat TP, dan daftar IKTP bernomor (tambah/hapus per poin). */
function TpEditor({ label, initial, onSave, onDelete, saveLabel = "Simpan", busy }: {
  label: string; initial: TpValue; saveLabel?: string; busy?: boolean;
  onSave: (v: TpValue) => void; onDelete?: () => void;
}) {
  const [code, setCode] = useState(initial.code);
  const [desc, setDesc] = useState(initial.description);
  const [inds, setInds] = useState<string[]>(initial.indicators);
  const [sem, setSem] = useState(initial.semester);
  const { semesters } = useSemester();
  const semOptions = Array.from(new Set(["Semester 1", "Semester 2", ...semesters]));
  const dirty = code !== initial.code || desc !== initial.description || JSON.stringify(inds) !== JSON.stringify(initial.indicators) || sem !== initial.semester;
  const hasEmpty = inds.some((x) => !x.trim());
  const submit = () => {
    if (!desc.trim()) return toast.error("Kalimat TP wajib diisi");
    if (hasEmpty) return toast.error("Semua poin IKTP harus terisi atau hapus poin yang kosong");
    onSave({ code: code.trim(), description: desc.trim(), indicators: inds.map((x) => x.trim()), semester: sem });
  };
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <div className="shrink-0 font-display font-bold">{label}</div>
        <Input className="w-28" value={code} placeholder="Kode" onChange={(e) => setCode(e.target.value)} aria-label="Kode TP" />
        <div className="flex-1" />
        {onDelete && <Button size="icon" variant="ghost" aria-label="Hapus TP" onClick={onDelete}><Trash2 className="size-4 text-destructive" /></Button>}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <label className="text-sm font-display font-semibold" htmlFor={`sem-${label}`}>Berlaku untuk</label>
        <select id={`sem-${label}`} value={sem} onChange={(e) => setSem(e.target.value)} className="rounded-xl border-2 border-border bg-background px-3 py-1.5 text-sm font-semibold">
          <option value="">Semua semester</option>
          {semOptions.map((x) => <option key={x} value={x}>{x}</option>)}
        </select>
      </div>
      <Textarea rows={3} value={desc} placeholder="Tuliskan Tujuan Pembelajaran…" onChange={(e) => setDesc(e.target.value)} aria-label="Tujuan Pembelajaran" />
      {desc.trim() && <p className="text-xs text-muted-foreground"><span className="font-semibold">Kalimat TP:</span> {desc.trim()}</p>}
      <div className="space-y-2 rounded-xl bg-muted/40 p-3">
        <div className="font-display text-sm font-bold">IKTP untuk {label}</div>
        <p className="text-xs text-muted-foreground">{IKTP_HINT}</p>
        {inds.map((v, i) => (
          <div key={i} className="flex items-start gap-2">
            <div className="w-6 shrink-0 pt-2 text-right text-sm font-semibold text-muted-foreground">{i + 1}.</div>
            <Textarea rows={2} className={!v.trim() ? "border-destructive" : ""} value={v} placeholder="Tuliskan indikator…" onChange={(e) => setInds(inds.map((x, j) => (j === i ? e.target.value : x)))} aria-label={`IKTP ${i + 1}`} />
            <Button size="icon" variant="ghost" aria-label={`Hapus IKTP ${i + 1}`} onClick={() => setInds(inds.filter((_, j) => j !== i))}><Trash2 className="size-4 text-destructive" /></Button>
          </div>
        ))}
        <Button size="sm" variant="outline" onClick={() => setInds([...inds, ""])}><Plus className="size-4" /> Tambah IKTP</Button>
      </div>
      <Button size="sm" disabled={busy || (!!onDelete && !dirty)} onClick={submit}><Save className="size-4" /> {saveLabel}</Button>
    </div>
  );
}

function TpRow({ o, index, onSave, onDelete }: { o: Objective; index: number; onSave: (v: { id: string } & TpValue) => void; onDelete: () => void }) {
  return (
    <div className="rounded-xl border-2 border-border bg-background p-3">
      <TpEditor label={`TP ${index + 1}`} initial={{ code: o.code, description: o.description, indicators: o.indicators ?? [], semester: o.semester ?? "" }}
        onSave={(v) => onSave({ id: o.id, ...v })} onDelete={onDelete} />
    </div>
  );
}
