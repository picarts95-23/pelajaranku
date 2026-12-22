import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { Camera, Loader2, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell, PageHeader } from "@/components/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/lib/auth-context";
import { useLang } from "@/lib/i18n";
import { supabase } from "@/integrations/supabase/client";
import { resolveAvatar } from "@/lib/character-roster";
import { compressAvatar } from "@/lib/image-compress";

export const Route = createFileRoute("/_authenticated/guru/profil")({
  head: () => ({ meta: [{ title: "Profil Guru · Pelajaranku" },
      { name: "description", content: "Atur foto dan data profil guru di Pelajaranku." },
    ] }),
  component: GuruProfil,
});

const MAX_PICK_BYTES = 15 * 1024 * 1024;

function GuruProfil() {
  const { user, profile, refresh } = useAuth();
  const { lang } = useLang();
  const id = lang === "id";
  const fileRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(profile?.full_name ?? "");
  const [subject, setSubject] = useState((profile as any)?.subject ?? "");
  const [motto, setMotto] = useState((profile as any)?.motto ?? "");
  const [bio, setBio] = useState((profile as any)?.bio ?? "");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const avatarSrc = resolveAvatar(profile as any, "guru");
  const hasPhoto = !!(profile as any)?.avatar_url;

  const onPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !user) return;
    if (file.size > MAX_PICK_BYTES) return toast.error(id ? "Foto terlalu besar (maks 15 MB)" : "Photo too large (max 15 MB)");
    setUploading(true);
    try {
      const { blob, ext } = await compressAvatar(file);
      const path = `${user.id}/avatar.${ext}`;
      // Remove the other-format leftover so only one small file per teacher remains.
      await supabase.storage.from("avatars").remove([`${user.id}/avatar.${ext === "webp" ? "jpg" : "webp"}`]);
      const { error: upErr } = await supabase.storage.from("avatars").upload(path, blob, {
        upsert: true, contentType: blob.type, cacheControl: "3600",
      });
      if (upErr) throw upErr;
      const { data } = supabase.storage.from("avatars").getPublicUrl(path);
      const url = `${data.publicUrl}?v=${Date.now()}`;
      const { error } = await supabase.from("profiles").update({ avatar_url: url } as any).eq("id", user.id);
      if (error) throw error;
      await refresh();
      toast.success(id ? "Foto profil diperbarui" : "Photo updated");
    } catch (err: any) {
      toast.error(err?.message ?? (id ? "Gagal mengunggah foto" : "Upload failed"));
    } finally {
      setUploading(false);
    }
  };

  const removePhoto = async () => {
    if (!user) return;
    setUploading(true);
    try {
      await supabase.storage.from("avatars").remove([`${user.id}/avatar.webp`, `${user.id}/avatar.jpg`]);
      const { error } = await supabase.from("profiles").update({ avatar_url: null } as any).eq("id", user.id);
      if (error) throw error;
      await refresh();
      toast.success(id ? "Foto dihapus" : "Photo removed");
    } catch (err: any) {
      toast.error(err?.message ?? "Error");
    } finally {
      setUploading(false);
    }
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!name.trim()) return toast.error(id ? "Nama wajib diisi" : "Name is required");
    setSaving(true);
    const { error } = await supabase.from("profiles").update({
      full_name: name.trim().slice(0, 100),
      subject: subject.trim().slice(0, 100) || null,
      motto: motto.trim().slice(0, 160) || null,
      bio: bio.trim().slice(0, 500) || null,
    } as any).eq("id", user.id);
    setSaving(false);
    if (error) return toast.error(error.message);
    await refresh();
    toast.success(id ? "Profil tersimpan" : "Profile saved");
  };

  return (
    <DashboardShell accent="guru">
      <PageHeader
        title={id ? "Profil Guru" : "Teacher Profile"}
        subtitle={id ? "Ganti foto dan data dirimu. Foto otomatis diperkecil agar ringan." : "Change your photo and details. Photos are shrunk automatically."}
      />
      <div className="mx-auto grid max-w-2xl gap-5">
        <section className="flex flex-col items-center gap-4 rounded-3xl border-2 border-border bg-card p-5 shadow-card-rpg sm:flex-row sm:p-6">
          <div className="relative size-28 shrink-0 overflow-hidden rounded-2xl ring-2 ring-guru bg-guru/10 sm:size-32">
            <img src={avatarSrc} alt={name || "Avatar"} width={128} height={128} className="size-full object-cover" />
            {uploading && (
              <div className="absolute inset-0 grid place-items-center bg-background/70"><Loader2 className="size-6 animate-spin" /></div>
            )}
          </div>
          <div className="flex min-w-0 flex-1 flex-col items-center gap-2 text-center sm:items-start sm:text-left">
            <div className="truncate font-display text-lg font-bold">{profile?.full_name}</div>
            <p className="text-xs text-muted-foreground">
              {id ? "JPG/PNG/WebP. Otomatis dipotong persegi & dikompres (~30 KB)." : "JPG/PNG/WebP. Auto-cropped square & compressed (~30 KB)."}
            </p>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onPick} />
            <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
              <Button type="button" size="sm" disabled={uploading} onClick={() => fileRef.current?.click()}>
                <Camera className="size-4" /> {id ? "Ganti foto" : "Change photo"}
              </Button>
              {hasPhoto && (
                <Button type="button" size="sm" variant="outline" disabled={uploading} onClick={removePhoto}>
                  <Trash2 className="size-4" /> {id ? "Hapus" : "Remove"}
                </Button>
              )}
            </div>
          </div>
        </section>

        <form onSubmit={save} className="grid gap-4 rounded-3xl border-2 border-border bg-card p-5 shadow-card-rpg sm:p-6">
          <div className="grid gap-1.5">
            <Label htmlFor="gp-name">{id ? "Nama lengkap" : "Full name"}</Label>
            <Input id="gp-name" value={name} maxLength={100} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="gp-subject">{id ? "Mata pelajaran / jabatan" : "Subject / role"}</Label>
            <Input id="gp-subject" value={subject} maxLength={100} onChange={(e) => setSubject(e.target.value)} placeholder="Bahasa Indonesia, Halaqoh" />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="gp-motto">{id ? "Motto" : "Motto"}</Label>
            <Input id="gp-motto" value={motto} maxLength={160} onChange={(e) => setMotto(e.target.value)} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="gp-bio">{id ? "Tentang saya" : "About me"}</Label>
            <Textarea id="gp-bio" value={bio} maxLength={500} rows={3} onChange={(e) => setBio(e.target.value)} />
          </div>
          <Button type="submit" disabled={saving} className="w-full sm:w-auto sm:justify-self-end">
            {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />} {id ? "Simpan" : "Save"}
          </Button>
        </form>
      </div>
    </DashboardShell>
  );
}
