import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { scopeToSemester, useSemester } from "@/lib/semester";
import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BookOpen, Copy, Plus, Trash2, Users, Search, UserPlus, X, Loader2, History, Sparkles, UserMinus, LogIn, Send, Pencil } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell, PageHeader, EmptyState } from "@/components/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useAuth } from "@/lib/auth-context";
import { useLang } from "@/lib/i18n";
import { supabase } from "@/integrations/supabase/client";
import { MultiSubjectSelect } from "@/components/subject-select";

export const Route = createFileRoute("/_authenticated/guru/kelas")({
  head: () => ({ meta: [{ title: "Kelas Guru · Pelajaranku" },
      { name: "description", content: "Kelas Guru untuk mengelola dan memantau pembelajaran di Pelajaranku." },
      { property: "og:title", content: "Kelas Guru · Pelajaranku" },
      { property: "og:description", content: "Kelas Guru untuk mengelola dan memantau pembelajaran di Pelajaranku." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ] }),
  component: GuruKelasPage,
});

function genCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(10));
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

interface ClassRow {
  id: string;
  name: string;
  code: string;
  subject: string | null;
  subjects: string[] | null;
  academic_year: string | null;
  description: string | null;
  class_enrollments?: { count: number }[];
}

function GuruKelasPage() {
  const { user, role, loading } = useAuth();
  const { semester, semesters, classIds } = useSemester();
  const navigate = useNavigate();
  const { t, lang } = useLang();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", subjects: [] as string[], academic_year: "", description: "" });
  const [manageClass, setManageClass] = useState<ClassRow | null>(null);
  const [editSubjectsClass, setEditSubjectsClass] = useState<ClassRow | null>(null);
  const [historyClass, setHistoryClass] = useState<ClassRow | null>(null);

  useEffect(() => {
    if (!loading && role && role !== "guru") navigate({ to: role === "admin" ? "/admin" : "/dashboard/siswa" });
  }, [role, loading, navigate]);

  const { data: classes = [] } = useQuery({
    queryKey: ["classes", user?.id, semester],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await scopeToSemester(supabase
        .from("classes").select("*, class_enrollments(count)"), classIds, "id")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as ClassRow[];
    },
  });

  const createMut = useMutation({
    mutationFn: async (payload: typeof form) => {
      if (!user) throw new Error("not signed in");
      const { error } = await supabase.from("classes").insert({
        teacher_id: user.id, name: payload.name, code: genCode(),
        subjects: payload.subjects,
        subject: payload.subjects[0] ?? null,
        academic_year: payload.academic_year || null,
        description: payload.description || null,
        ...(semesters.length ? { semester: semester || "Semester 1" } : {}),
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success(lang === "id" ? "Kelas dibuat" : "Class created");
      setOpen(false); setForm({ name: "", subjects: [], academic_year: "", description: "" });
      qc.invalidateQueries({ queryKey: ["classes"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteMut = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("classes").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success(lang === "id" ? "Kelas dihapus" : "Class deleted");
      qc.invalidateQueries({ queryKey: ["classes"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <DashboardShell accent="guru">
      <PageHeader
        title={t("navClasses")}
        subtitle={lang === "id" ? "Kelola kelas, undang siswa, dan atur anggota" : "Manage classes, invite students, and manage members"}
        actions={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button variant="guru"><Plus className="size-4" /> {t("newClass")}</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>{t("newClass")}</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <div><Label>{t("className2")}</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="VIII-A" /></div>
                <div>
                  <Label>{lang === "id" ? "Mata Pelajaran (bisa lebih dari satu)" : "Subjects (one or more)"}</Label>
                  <div className="mt-1.5">
                    <MultiSubjectSelect value={form.subjects} onChange={(v) => setForm({ ...form, subjects: v })} />
                  </div>
                </div>
                <details className="rounded-xl border-2 border-border bg-muted/30 p-3">
                  <summary className="cursor-pointer text-sm font-display font-semibold text-muted-foreground">
                    {lang === "id" ? "Opsional (tahun ajaran & deskripsi)" : "Optional (academic year & description)"}
                  </summary>
                  <div className="mt-3 space-y-3">
                    <div><Label>{t("academicYear")}</Label><Input value={form.academic_year} onChange={(e) => setForm({ ...form, academic_year: e.target.value })} placeholder="2025/2026" /></div>
                    <div><Label>{t("description")}</Label><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
                  </div>
                </details>
              </div>
              <DialogFooter>
                <Button variant="ghost" onClick={() => setOpen(false)}>{t("cancel")}</Button>
                <Button variant="guru" disabled={!form.name || createMut.isPending} onClick={() => createMut.mutate(form)}>{t("save")}</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />

      {classes.length === 0 ? (
        <EmptyState message={t("empty")} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {classes.map((c) => (
            <div key={c.id} className="rounded-2xl border-2 border-border bg-card p-5 shadow-card-rpg">
              <div className="flex items-start justify-between gap-2">
                <div className="grid size-12 place-items-center rounded-xl bg-gradient-magic text-on-color shadow-soft">
                  <BookOpen className="size-5" />
                </div>
                <button
                  onClick={() => { navigator.clipboard.writeText(c.code); toast.success(t("codeCopied")); }}
                  className="flex items-center gap-1 rounded-full bg-muted px-3 py-1 font-mono text-xs font-bold hover:bg-muted/70"
                  title={t("copyCode")}
                >
                  {c.code} <Copy className="size-3" />
                </button>
              </div>
              <h3 className="mt-3 font-display text-lg font-bold">{c.name}</h3>
              {(c.subjects && c.subjects.length > 0) ? (
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {c.subjects.map((s) => (
                    <span key={s} className="rounded-full bg-guru/10 px-2 py-0.5 text-xs font-semibold text-guru-ink">{s}</span>
                  ))}
                </div>
              ) : (
                <div className="text-xs text-muted-foreground">{c.subject ?? "—"}</div>
              )}
              {c.academic_year && <div className="mt-1 text-xs text-muted-foreground">{c.academic_year}</div>}
              {c.description && <p className="mt-2 line-clamp-2 text-sm text-foreground/80">{c.description}</p>}
              <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Users className="size-4" /> {c.class_enrollments?.[0]?.count ?? 0} {t("members").toLowerCase()}
                </div>
                <div className="flex items-center gap-1">
                  <Button size="sm" variant="outline" onClick={() => setManageClass(c)}>
                    <Users className="size-4" /> {lang === "id" ? "Anggota" : "Members"}
                  </Button>
                  <Button size="sm" variant="ghost" title={lang === "id" ? "Ubah mata pelajaran" : "Edit subjects"} onClick={() => setEditSubjectsClass(c)}>
                    <Pencil className="size-4" />
                  </Button>
                  <Button size="sm" variant="ghost" title={lang === "id" ? "Riwayat" : "History"} onClick={() => setHistoryClass(c)}>
                    <History className="size-4" />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => { if (confirm(`${t("delete")}?`)) deleteMut.mutate(c.id); }}>
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ManageMembersDialog
        klass={manageClass}
        onClose={() => setManageClass(null)}
      />
      <EditSubjectsDialog
        klass={editSubjectsClass}
        onClose={() => setEditSubjectsClass(null)}
      />
      <ActivityHistoryDialog
        klass={historyClass}
        onClose={() => setHistoryClass(null)}
      />
    </DashboardShell>
  );
}

function EditSubjectsDialog({ klass, onClose }: { klass: ClassRow | null; onClose: () => void }) {
  const { lang } = useLang();
  const qc = useQueryClient();
  const [value, setValue] = useState<string[]>([]);

  useEffect(() => {
    if (klass) setValue(Array.isArray(klass.subjects) ? klass.subjects : (klass.subject ? [klass.subject] : []));
  }, [klass]);

  const saveMut = useMutation({
    mutationFn: async () => {
      if (!klass) throw new Error("no class");
      const { error } = await supabase
        .from("classes")
        .update({ subjects: value, subject: value[0] ?? null })
        .eq("id", klass.id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success(lang === "id" ? "Mata pelajaran diperbarui" : "Subjects updated");
      qc.invalidateQueries({ queryKey: ["classes"] });
      onClose();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <Dialog open={!!klass} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {lang === "id" ? "Ubah Mata Pelajaran" : "Edit Subjects"} · {klass?.name}
          </DialogTitle>
        </DialogHeader>
        <div>
          <Label className="mb-1.5 block">
            {lang === "id" ? "Pilih atau tambah mapel yang diampu di kelas ini" : "Select or add subjects taught in this class"}
          </Label>
          <MultiSubjectSelect value={value} onChange={setValue} />
          <p className="mt-2 text-xs text-muted-foreground">
            {lang === "id"
              ? "Hilangkan tanda untuk menghapus mapel dari kelas ini. Mapel baru akan otomatis masuk daftar mata pelajaran yang Anda ampu."
              : "Untick to remove a subject from this class. New subjects are added to your teaching list automatically."}
          </p>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>{lang === "id" ? "Batal" : "Cancel"}</Button>
          <Button variant="guru" disabled={saveMut.isPending} onClick={() => saveMut.mutate()}>
            {saveMut.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
            {lang === "id" ? "Simpan" : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface StudentProfile {
  id: string;
  full_name: string;
  class_name: string | null;
  school_id_number: string | null;
}

function ManageMembersDialog({ klass, onClose }: { klass: ClassRow | null; onClose: () => void }) {
  const { lang } = useLang();
  const qc = useQueryClient();
  const [search, setSearch] = useState("");

  const enrolledQ = useQuery({
    queryKey: ["enrollments", klass?.id],
    enabled: !!klass,
    queryFn: async () => {
      const { data: rows, error } = await supabase
        .from("class_enrollments")
        .select("id, student_id, joined_at")
        .eq("class_id", klass!.id);
      if (error) throw error;
      const enrollments = rows ?? [];
      const ids = enrollments.map((r) => r.student_id);
      let profiles: StudentProfile[] = [];
      if (ids.length > 0) {
        const [{ data: profs, error: pErr }, { data: privs }] = await Promise.all([
          supabase.from("profiles").select("id, full_name, class_name").in("id", ids),
          supabase.from("profile_private").select("id, school_id_number").in("id", ids),
        ]);
        if (pErr) throw pErr;
        const nisMap = new Map((privs ?? []).map((r: any) => [r.id, r.school_id_number]));
        profiles = (profs ?? []).map((p: any) => ({
          id: p.id,
          full_name: p.full_name,
          class_name: p.class_name,
          school_id_number: nisMap.get(p.id) ?? null,
        })) as StudentProfile[];
      }
      const map = new Map(profiles.map((p) => [p.id, p]));
      return enrollments.map((e) => ({
        id: e.id,
        student_id: e.student_id,
        profiles: map.get(e.student_id) ?? null,
      }));
    },
  });

  const enrolledIds = useMemo(
    () => new Set((enrolledQ.data ?? []).map((e) => e.student_id)),
    [enrolledQ.data]
  );

  // Search students (only role 'siswa') via secure RPC — works regardless of
  // user_roles RLS, and an empty term browses all students.
  const searchQ = useQuery({
    queryKey: ["student-search", klass?.id, search],
    enabled: !!klass,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("search_students", {
        _term: search.trim(),
      });
      if (error) throw error;
      return (data ?? []) as StudentProfile[];
    },
  });

  const addMut = useMutation({
    mutationFn: async (studentId: string) => {
      if (!klass) throw new Error("no class");
      const { error } = await supabase
        .from("class_enrollments")
        .insert({ class_id: klass.id, student_id: studentId });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success(lang === "id" ? "Siswa ditambahkan" : "Student added");
      qc.invalidateQueries({ queryKey: ["enrollments", klass?.id] });
      qc.invalidateQueries({ queryKey: ["classes"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const removeMut = useMutation({
    mutationFn: async (enrollmentId: string) => {
      const { error } = await supabase
        .from("class_enrollments").delete().eq("id", enrollmentId);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success(lang === "id" ? "Siswa dikeluarkan" : "Student removed");
      qc.invalidateQueries({ queryKey: ["enrollments", klass?.id] });
      qc.invalidateQueries({ queryKey: ["classes"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const { user } = useAuth();
  const copyJoinInfo = async () => {
    if (!klass) return;
    const text = lang === "id"
      ? `Gabung kelas "${klass.name}" di Pelajaranku dengan kode: ${klass.code}`
      : `Join class "${klass.name}" on Pelajaranku with code: ${klass.code}`;
    navigator.clipboard.writeText(text);
    toast.success(lang === "id" ? "Undangan disalin" : "Invite copied");
    if (user) {
      await supabase.from("class_activities").insert({
        class_id: klass.id,
        actor_id: user.id,
        action: "invite_sent",
        metadata: { channel: "clipboard" },
      });
      qc.invalidateQueries({ queryKey: ["class-activities", klass.id] });
    }
  };

  return (
    <Dialog open={!!klass} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {lang === "id" ? "Anggota Kelas" : "Class Members"} · {klass?.name}
          </DialogTitle>
        </DialogHeader>

        {/* Invite block */}
        <div className="rounded-2xl border-2 border-dashed border-accent/40 bg-accent/5 p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-xs uppercase tracking-wider text-muted-foreground">
                {lang === "id" ? "Kode Gabung" : "Join Code"}
              </div>
              <div className="font-mono text-2xl font-bold tracking-widest">{klass?.code}</div>
            </div>
            <Button variant="outline" size="sm" onClick={copyJoinInfo}>
              <Copy className="size-4" /> {lang === "id" ? "Salin Undangan" : "Copy Invite"}
            </Button>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {lang === "id"
              ? "Siswi dapat menggabungkan diri di menu Kelas mereka menggunakan kode ini."
              : "Students can self-join from their Classes menu using this code."}
          </p>
        </div>

        {/* Add by name — no code required */}
        <div>
          <Label className="mb-1.5 block">
            {lang === "id" ? "Undang siswa berdasarkan nama" : "Invite students by name"}
          </Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={lang === "id" ? "Cari nama atau NIS…" : "Search name or student ID…"}
              className="pl-9"
            />
          </div>
          <div className="mt-2 max-h-56 overflow-y-auto rounded-xl border-2 border-border">
            {searchQ.isLoading ? (
              <div className="flex items-center justify-center gap-2 p-4 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" /> {lang === "id" ? "Mencari…" : "Searching…"}
              </div>
            ) : (searchQ.data ?? []).length === 0 ? (
              <div className="p-4 text-center text-sm text-muted-foreground">
                {search.trim()
                  ? (lang === "id" ? "Tidak ada hasil" : "No results")
                  : (lang === "id" ? "Belum ada siswa terdaftar" : "No students registered yet")}
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {(searchQ.data ?? []).map((s) => {
                  const already = enrolledIds.has(s.id);
                  return (
                    <li key={s.id} className="flex items-center justify-between gap-3 p-3">
                      <div className="min-w-0">
                        <div className="truncate font-display text-sm font-semibold">{s.full_name}</div>
                        <div className="text-xs text-muted-foreground">
                          {s.class_name ?? "—"} {s.school_id_number ? `· ${s.school_id_number}` : ""}
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant={already ? "ghost" : "siswa"}
                        disabled={already || addMut.isPending}
                        onClick={() => addMut.mutate(s.id)}
                      >
                        {already ? (
                          lang === "id" ? "Sudah anggota" : "Enrolled"
                        ) : (
                          <><UserPlus className="size-4" /> {lang === "id" ? "Undang" : "Invite"}</>
                        )}
                      </Button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>


        {/* Member list */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <Label>
              {lang === "id" ? "Daftar Anggota" : "Member List"} ({enrolledQ.data?.length ?? 0})
            </Label>
          </div>
          <div className="max-h-72 overflow-y-auto rounded-xl border-2 border-border">
            {enrolledQ.isLoading ? (
              <div className="flex items-center justify-center gap-2 p-6 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" /> {lang === "id" ? "Memuat…" : "Loading…"}
              </div>
            ) : (enrolledQ.data ?? []).length === 0 ? (
              <div className="p-6 text-center text-sm text-muted-foreground">
                {lang === "id" ? "Belum ada anggota di kelas ini." : "No members yet in this class."}
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {(enrolledQ.data ?? []).map((e) => (
                  <li key={e.id} className="flex items-center justify-between gap-3 p-3">
                    <div className="min-w-0">
                      <div className="truncate font-display text-sm font-semibold">
                        {e.profiles?.full_name ?? "—"}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {e.profiles?.class_name ?? "—"}
                        {e.profiles?.school_id_number ? ` · ${e.profiles.school_id_number}` : ""}
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={removeMut.isPending}
                      onClick={() => {
                        if (confirm(lang === "id" ? "Keluarkan siswa ini?" : "Remove this student?"))
                          removeMut.mutate(e.id);
                      }}
                    >
                      <X className="size-4 text-destructive" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>{lang === "id" ? "Selesai" : "Done"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface ActivityRow {
  id: string;
  action: string;
  actor_id: string | null;
  target_user_id: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

function ActivityHistoryDialog({ klass, onClose }: { klass: ClassRow | null; onClose: () => void }) {
  const { lang } = useLang();

  const { data: activities = [], isLoading } = useQuery({
    queryKey: ["class-activities", klass?.id],
    enabled: !!klass,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("class_activities")
        .select("id, action, actor_id, target_user_id, metadata, created_at")
        .eq("class_id", klass!.id)
        .order("created_at", { ascending: false })
        .limit(200);
      if (error) throw error;
      return (data ?? []) as ActivityRow[];
    },
  });

  const userIds = useMemo(() => {
    const ids = new Set<string>();
    for (const a of activities) {
      if (a.actor_id) ids.add(a.actor_id);
      if (a.target_user_id) ids.add(a.target_user_id);
    }
    return [...ids];
  }, [activities]);

  const { data: nameMap = {} } = useQuery({
    queryKey: ["activity-names", klass?.id, userIds.join(",")],
    enabled: userIds.length > 0,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles").select("id, full_name").in("id", userIds);
      if (error) throw error;
      const map: Record<string, string> = {};
      for (const p of data ?? []) map[p.id] = p.full_name;
      return map;
    },
  });

  const labelFor = (action: string) => {
    const map: Record<string, { id: string; en: string; icon: typeof Sparkles; tint: string }> = {
      class_created: { id: "Kelas dibuat", en: "Class created", icon: Sparkles, tint: "bg-magic/15 text-magic-ink" },
      invite_sent: { id: "Undangan dibagikan", en: "Invite shared", icon: Send, tint: "bg-accent/15 text-accent-ink" },
      student_enrolled: { id: "Siswa didaftarkan", en: "Student enrolled", icon: UserPlus, tint: "bg-guru/15 text-guru-ink" },
      student_joined: { id: "Siswa bergabung", en: "Student joined", icon: LogIn, tint: "bg-siswa/15 text-siswa-ink" },
      student_removed: { id: "Siswa dikeluarkan", en: "Student removed", icon: UserMinus, tint: "bg-destructive/15 text-destructive" },
    };
    return map[action] ?? { id: action, en: action, icon: History, tint: "bg-muted text-muted-foreground" };
  };

  const fmt = (iso: string) =>
    new Date(iso).toLocaleString(lang === "id" ? "id-ID" : "en-US", {
      dateStyle: "medium", timeStyle: "short",
    });

  return (
    <Dialog open={!!klass} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {lang === "id" ? "Riwayat Aktivitas" : "Activity History"} · {klass?.name}
          </DialogTitle>
        </DialogHeader>

        <div className="max-h-[60vh] overflow-y-auto rounded-xl border-2 border-border">
          {isLoading ? (
            <div className="flex items-center justify-center gap-2 p-8 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" /> {lang === "id" ? "Memuat…" : "Loading…"}
            </div>
          ) : activities.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground">
              {lang === "id" ? "Belum ada aktivitas." : "No activity yet."}
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {activities.map((a) => {
                const meta = labelFor(a.action);
                const Icon = meta.icon;
                const actor = a.actor_id ? nameMap[a.actor_id] ?? "—" : "Sistem";
                const target = a.target_user_id ? nameMap[a.target_user_id] : null;
                return (
                  <li key={a.id} className="flex items-start gap-3 p-3">
                    <div className={`grid size-9 shrink-0 place-items-center rounded-lg ${meta.tint}`}>
                      <Icon className="size-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-display text-sm font-semibold">
                        {lang === "id" ? meta.id : meta.en}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        <span className="font-medium text-foreground/80">{actor}</span>
                        {target && (
                          <> {lang === "id" ? "→" : "→"} <span className="font-medium text-foreground/80">{target}</span></>
                        )}
                        {" · "}{fmt(a.created_at)}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>{lang === "id" ? "Tutup" : "Close"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
