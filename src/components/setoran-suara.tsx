import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Mic, Send, Trash2, Loader2, CheckCircle2, Clock, Volume2 } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { VoiceRecorder } from "@/components/voice-recorder";
import { CollapseButton, CountPill, useCollapsed } from "@/components/collapse";
import { useAuth } from "@/lib/auth-context";
import { useLang } from "@/lib/i18n";
import { supabase } from "@/integrations/supabase/client";
import { SURAHS } from "@/lib/quran-data";
import { SETORAN_TYPES, IQRO_JILID, computeTotal, predikatOf, setoranLabel } from "@/lib/mutabaah";

const BUCKET = "setoran-suara";
const MAX_SECONDS = 120; // satu setoran maksimal 2 menit agar file kecil
const db = supabase as any;

function extOf(mime: string) {
  if (mime.includes("mp4") || mime.includes("m4a") || mime.includes("aac")) return "m4a";
  if (mime.includes("ogg")) return "ogg";
  if (mime.includes("mpeg")) return "mp3";
  return "webm";
}

function describe(r: any, lang: string) {
  const what = r.session_type === "iqro"
    ? `Iqro${r.iqro_jilid ? ` jilid ${r.iqro_jilid}` : ""}${r.iqro_page ? ` hal. ${r.iqro_page}` : ""}`
    : `${r.surah ?? "—"}${r.ayat_from ? ` : ${r.ayat_from}${r.ayat_to ? `–${r.ayat_to}` : ""}` : ""}`;
  return `${setoranLabel(r.session_type, lang)} · ${what}`;
}

/** Audio player that fetches a short-lived signed URL only when asked (keeps the page light). */
function SignedAudio({ path, lang }: { path: string; lang: string }) {
  const [url, setUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const load = async () => {
    setBusy(true);
    const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(path, 900);
    setBusy(false);
    if (error || !data) return toast.error(lang === "id" ? "Rekaman tidak dapat dimuat" : "Cannot load recording");
    setUrl(data.signedUrl);
  };
  if (url) return <audio src={url} controls autoPlay className="h-9 w-full max-w-sm" />;
  return (
    <Button type="button" size="sm" variant="outline" onClick={load} disabled={busy}>
      {busy ? <Loader2 className="size-4 animate-spin" /> : <Volume2 className="size-4" />}
      {lang === "id" ? "Putar rekaman" : "Play recording"}
    </Button>
  );
}

/* ------------------------------------------------------------------ SISWA */

export function SiswaSetoranPanel() {
  const { user } = useAuth();
  const { lang } = useLang();
  const id = lang === "id";
  const qc = useQueryClient();
  const [open, toggle] = useCollapsed("siswa-setoran", true);
  const [classId, setClassId] = useState("");
  const [type, setType] = useState("ziyadah");
  const [surah, setSurah] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [jilid, setJilid] = useState("");
  const [page, setPage] = useState("");
  const [note, setNote] = useState("");
  const [clip, setClip] = useState<{ blob: Blob; seconds: number } | null>(null);
  const [recKey, setRecKey] = useState(0);

  const { data: classes = [] } = useQuery({
    queryKey: ["setoran-classes", user?.id], enabled: !!user,
    queryFn: async () => {
      const { data: enr } = await supabase.from("class_enrollments").select("class_id").eq("student_id", user!.id);
      const ids = (enr ?? []).map((e: any) => e.class_id);
      if (!ids.length) return [];
      const { data } = await supabase.from("classes").select("id, name, teacher_id").in("id", ids).order("name");
      return (data ?? []) as { id: string; name: string; teacher_id: string }[];
    },
  });

  const { data: mine = [] } = useQuery({
    queryKey: ["siswa-setoran", user?.id], enabled: !!user,
    queryFn: async () => (await db.from("tahfidz_setoran").select("*, tahfidz_mutabaah(total_score, predikat)").order("created_at", { ascending: false }).limit(20)).data ?? [],
  });

  const send = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("no user");
      const cls = classes.find((c) => c.id === classId);
      if (!cls) throw new Error(id ? "Pilih kelas" : "Pick a class");
      if (type === "iqro" ? !jilid : !surah) throw new Error(id ? (type === "iqro" ? "Pilih jilid Iqro" : "Pilih surah") : "Pick surah / jilid");
      if (!clip) throw new Error(id ? "Rekam bacaanmu dulu" : "Record first");
      const path = `${user.id}/${Date.now()}.${extOf(clip.blob.type)}`;
      const { error: upErr } = await supabase.storage.from(BUCKET).upload(path, clip.blob, { contentType: clip.blob.type, upsert: false });
      if (upErr) throw upErr;
      const { error } = await db.from("tahfidz_setoran").insert({
        student_id: user.id, teacher_id: cls.teacher_id, class_id: cls.id, session_type: type,
        surah: type === "iqro" ? null : surah,
        ayat_from: type !== "iqro" && from ? Number(from) : null,
        ayat_to: type !== "iqro" && to ? Number(to) : null,
        iqro_jilid: type === "iqro" && jilid ? Number(jilid) : null,
        iqro_page: type === "iqro" && page ? Number(page) : null,
        student_note: note.trim().slice(0, 300) || null,
        audio_path: path, duration_seconds: clip.seconds,
      });
      if (error) { await supabase.storage.from(BUCKET).remove([path]); throw error; }
    },
    onSuccess: () => {
      toast.success(id ? "Setoran terkirim ke guru ✨" : "Sent to your teacher");
      setClip(null); setNote(""); setRecKey((k) => k + 1);
      qc.invalidateQueries({ queryKey: ["siswa-setoran"] });
    },
    onError: (e: any) => toast.error(e?.message ?? "Error"),
  });

  const remove = useMutation({
    mutationFn: async (r: any) => {
      if (r.audio_path) await supabase.storage.from(BUCKET).remove([r.audio_path]);
      const { error } = await db.from("tahfidz_setoran").delete().eq("id", r.id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["siswa-setoran"] }),
    onError: (e: any) => toast.error(e?.message ?? "Error"),
  });

  return (
    <section className="mb-5 rounded-3xl border-2 border-siswa/40 bg-siswa/5 p-3.5 shadow-card-rpg sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-display text-base font-bold sm:text-lg"><Mic className="size-5 text-siswa-ink" /> {id ? "Setor Bacaan (Suara)" : "Submit Recitation (Voice)"}</h2>
        <CollapseButton open={open} onToggle={toggle} label={id ? "Ciutkan/buka" : "Collapse/expand"} />
      </div>
      {open && (
        <div className="mt-3 grid gap-3">
          {classes.length === 0 ? (
            <p className="text-sm text-muted-foreground">{id ? "Kamu belum tergabung di kelas." : "You are not enrolled in a class yet."}</p>
          ) : (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="grid gap-1.5">
                  <Label>{id ? "Kelas" : "Class"}</Label>
                  <Select value={classId} onValueChange={setClassId}>
                    <SelectTrigger><SelectValue placeholder={id ? "Pilih kelas" : "Pick class"} /></SelectTrigger>
                    <SelectContent>{classes.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="grid gap-1.5">
                  <Label>{id ? "Jenis setoran" : "Type"}</Label>
                  <Select value={type} onValueChange={setType}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{SETORAN_TYPES.map((t) => <SelectItem key={t.value} value={t.value}>{id ? t.id : t.en}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
              {type === "iqro" ? (
                <div className="grid grid-cols-2 gap-3">
                  <div className="grid gap-1.5">
                    <Label>Jilid</Label>
                    <Select value={jilid} onValueChange={setJilid}>
                      <SelectTrigger><SelectValue placeholder="Jilid" /></SelectTrigger>
                      <SelectContent>{IQRO_JILID.map((j) => <SelectItem key={j} value={String(j)}>Jilid {j}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-1.5"><Label>{id ? "Halaman" : "Page"}</Label><Input inputMode="numeric" value={page} onChange={(e) => setPage(e.target.value.replace(/\D/g, ""))} /></div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-[2fr_1fr_1fr]">
                  <div className="col-span-2 grid gap-1.5 sm:col-span-1">
                    <Label>Surah</Label>
                    <Select value={surah} onValueChange={setSurah}>
                      <SelectTrigger><SelectValue placeholder={id ? "Pilih surah" : "Pick surah"} /></SelectTrigger>
                      <SelectContent className="max-h-72">{SURAHS.map((s) => <SelectItem key={s.number} value={s.name}>{s.number}. {s.name}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-1.5"><Label>{id ? "Ayat dari" : "From"}</Label><Input inputMode="numeric" value={from} onChange={(e) => setFrom(e.target.value.replace(/\D/g, ""))} /></div>
                  <div className="grid gap-1.5"><Label>{id ? "Sampai" : "To"}</Label><Input inputMode="numeric" value={to} onChange={(e) => setTo(e.target.value.replace(/\D/g, ""))} /></div>
                </div>
              )}
              <VoiceRecorder key={recKey} maxSeconds={MAX_SECONDS} onChange={(d) => setClip(d.blob ? { blob: d.blob, seconds: d.seconds ?? 0 } : null)} />
              <Textarea rows={2} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} placeholder={id ? "Catatan untuk guru (opsional)" : "Note for teacher (optional)"} />
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-muted-foreground">{id ? `Maks. ${MAX_SECONDS / 60} menit. Rekaman dihapus otomatis setelah dinilai.` : `Max ${MAX_SECONDS / 60} min. Recordings are auto-deleted after grading.`}</p>
                <Button type="button" disabled={send.isPending || !clip} onClick={() => send.mutate()}>
                  {send.isPending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />} {id ? "Kirim" : "Send"}
                </Button>
              </div>
            </>
          )}

          {(mine as any[]).length > 0 && (
            <div className="mt-1 grid gap-2">
              <h3 className="font-display text-sm font-bold">{id ? "Setoran saya" : "My submissions"}</h3>
              {(mine as any[]).map((r) => (
                <div key={r.id} className="rounded-xl border border-border bg-card p-2.5 text-sm">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 font-display font-semibold leading-snug">{describe(r, lang)}</div>
                    {r.status === "graded"
                      ? <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-semibold text-theme-emerald-700"><CheckCircle2 className="size-3.5" /> {r.tahfidz_mutabaah?.total_score ?? "—"}</span>
                      : <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs text-muted-foreground"><Clock className="size-3.5" /> {id ? "Menunggu" : "Pending"}</span>}
                  </div>
                  <div className="text-xs text-muted-foreground">{format(new Date(r.created_at), "dd MMM yyyy HH:mm")}{r.tahfidz_mutabaah?.predikat ? ` · ${r.tahfidz_mutabaah.predikat}` : ""}</div>
                  {r.feedback && <p className="mt-1 rounded-lg bg-muted/50 p-2 text-xs leading-relaxed"><b>{id ? "Koreksi guru: " : "Teacher feedback: "}</b>{r.feedback}</p>}
                  {r.audio_path && <div className="mt-2"><SignedAudio path={r.audio_path} lang={lang} /></div>}
                  {r.status === "graded" && r.audio_path && r.audio_expires_at && (
                    <p className="mt-1 text-[11px] text-muted-foreground">{id ? "Rekaman dihapus otomatis pada " : "Recording auto-deleted on "}{format(new Date(r.audio_expires_at), "dd MMM yyyy")}</p>
                  )}
                  {r.status === "submitted" && (
                    <Button type="button" size="sm" variant="ghost" className="mt-1 text-destructive" disabled={remove.isPending} onClick={() => remove.mutate(r)}>
                      <Trash2 className="size-4" /> {id ? "Tarik kembali" : "Withdraw"}
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------- GURU */

export function GuruSetoranPanel() {
  const { user } = useAuth();
  const { lang } = useLang();
  const id = lang === "id";
  const [open, toggle] = useCollapsed("guru-setoran", true);

  const { data: pending = [] } = useQuery({
    queryKey: ["guru-setoran", user?.id], enabled: !!user,
    queryFn: async () => {
      const { data } = await db.from("tahfidz_setoran").select("*, classes(name)").eq("status", "submitted").order("created_at", { ascending: true }).limit(50);
      const rows = (data ?? []) as any[];
      const ids = Array.from(new Set(rows.map((r) => r.student_id)));
      if (!ids.length) return rows;
      const { data: profs } = await supabase.from("profiles").select("id, full_name").in("id", ids);
      return rows.map((r) => ({ ...r, student: (profs ?? []).find((p: any) => p.id === r.student_id) }));
    },
  });

  if ((pending as any[]).length === 0) return null;
  return (
    <section className="mb-5 rounded-3xl border-2 border-guru/40 bg-guru/5 p-3.5 shadow-card-rpg sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-display text-base font-bold sm:text-lg">
          <Mic className="size-5 text-guru-ink" /> {id ? "Setoran Suara Masuk" : "Incoming Voice Submissions"} <CountPill>{(pending as any[]).length}</CountPill>
        </h2>
        <CollapseButton open={open} onToggle={toggle} label={id ? "Ciutkan/buka" : "Collapse/expand"} />
      </div>
      {open && <div className="mt-3 grid gap-3">{(pending as any[]).map((r) => <GradeCard key={r.id} r={r} lang={lang} />)}</div>}
    </section>
  );
}

function ScoreInput({ label, value, onChange }: { label: string; value: number; onChange: (n: number) => void }) {
  return (
    <div className="grid gap-1">
      <Label className="text-xs">{label}</Label>
      <Input inputMode="numeric" value={String(value)} onChange={(e) => onChange(Math.min(100, Number(e.target.value.replace(/\D/g, "")) || 0))} />
    </div>
  );
}

function GradeCard({ r, lang }: { r: any; lang: string }) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const id = lang === "id";
  const [taj, setTaj] = useState(80);
  const [kel, setKel] = useState(80);
  const [fas, setFas] = useState(80);
  const [adab, setAdab] = useState({ aurat: true, focus: true, etika: true });
  const [feedback, setFeedback] = useState("");
  const [days, setDays] = useState("30");
  const total = computeTotal(taj, kel, fas);

  const grade = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("no user");
      const { data: rec, error } = await db.from("tahfidz_mutabaah").insert({
        teacher_id: user.id, student_id: r.student_id, class_id: r.class_id,
        session_date: format(new Date(), "yyyy-MM-dd"),
        session_type: r.session_type, setoran_kind: r.session_type,
        surah: r.surah, ayat_from: r.ayat_from, ayat_to: r.ayat_to,
        iqro_jilid: r.iqro_jilid, iqro_page: r.iqro_page,
        tajwid_score: taj, kelancaran_score: kel, fashohah_score: fas,
        adab_aurat: adab.aurat, adab_focus: adab.focus, adab_etika: adab.etika,
        total_score: total, predikat: predikatOf(total, "id"),
        notes: feedback.trim() || null,
      }).select("id").single();
      if (error) throw error;
      const expires = new Date(Date.now() + Number(days) * 86400000).toISOString();
      const { error: e2 } = await db.from("tahfidz_setoran").update({
        status: "graded", mutabaah_id: rec.id, feedback: feedback.trim() || null,
        graded_at: new Date().toISOString(), audio_expires_at: expires,
      }).eq("id", r.id);
      if (e2) throw e2;
    },
    onSuccess: () => {
      toast.success(id ? "Setoran dinilai" : "Graded");
      qc.invalidateQueries({ queryKey: ["guru-setoran"] });
      qc.invalidateQueries({ queryKey: ["mutabaah"] });
    },
    onError: (e: any) => toast.error(e?.message ?? "Error"),
  });

  return (
    <div className="rounded-2xl border border-border bg-card p-3 text-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="font-display font-bold leading-snug">{r.student?.full_name ?? "—"} <span className="font-normal text-muted-foreground">· {r.classes?.name}</span></div>
          <div className="text-xs text-muted-foreground">{describe(r, lang)} · {format(new Date(r.created_at), "dd MMM HH:mm")}{r.duration_seconds ? ` · ${r.duration_seconds}s` : ""}</div>
        </div>
      </div>
      {r.student_note && <p className="mt-1 text-xs italic text-muted-foreground">“{r.student_note}”</p>}
      {r.audio_path && <div className="mt-2"><SignedAudio path={r.audio_path} lang={lang} /></div>}
      <div className="mt-3 grid grid-cols-3 gap-2">
        <ScoreInput label="Tajwid" value={taj} onChange={setTaj} />
        <ScoreInput label={id ? "Kelancaran" : "Fluency"} value={kel} onChange={setKel} />
        <ScoreInput label="Fashohah" value={fas} onChange={setFas} />
      </div>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
        {([["aurat", id ? "Aurat" : "Dress"], ["focus", id ? "Fokus" : "Focus"], ["etika", id ? "Etika" : "Manners"]] as const).map(([k, l]) => (
          <label key={k} className="inline-flex items-center gap-1.5">
            <input type="checkbox" checked={adab[k]} onChange={(e) => setAdab({ ...adab, [k]: e.target.checked })} /> {id ? "Adab" : "Adab"}: {l}
          </label>
        ))}
      </div>
      <Textarea className="mt-2" rows={2} maxLength={500} value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder={id ? "Catatan koreksi, mis. makhraj ha perlu diulang" : "Correction notes"} />
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs text-muted-foreground">{id ? "Total" : "Total"}: <b className="text-foreground">{total}</b> · {predikatOf(total, lang)}</div>
        <div className="flex items-center gap-2">
          <Select value={days} onValueChange={setDays}>
            <SelectTrigger className="h-9 w-auto min-w-[9.5rem] text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="15">{id ? "Hapus rekaman 15 hari" : "Delete audio in 15 days"}</SelectItem>
              <SelectItem value="30">{id ? "Hapus rekaman 30 hari" : "Delete audio in 30 days"}</SelectItem>
            </SelectContent>
          </Select>
          <Button size="sm" disabled={grade.isPending} onClick={() => grade.mutate()}>
            {grade.isPending ? <Loader2 className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />} {id ? "Simpan nilai" : "Save grade"}
          </Button>
        </div>
      </div>
    </div>
  );
}
