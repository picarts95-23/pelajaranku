import { createServerFn } from "@tanstack/react-start";

/**
 * Masuk memakai satu kolom: email, nama akun (username), atau nama lengkap.
 * Pencarian email dilakukan di server sehingga email siswa tidak dibocorkan ke browser;
 * yang dikembalikan hanya token sesi bila kata sandi benar.
 */
export const signInWithIdentifier = createServerFn({ method: "POST" })
  .inputValidator((input: { identifier: string; password: string }) => {
    if (!input || typeof input.identifier !== "string" || typeof input.password !== "string") throw new Error("Data tidak valid.");
    const identifier = input.identifier.trim().slice(0, 200);
    if (!identifier || !input.password) throw new Error("Isi nama akun/email dan kata sandi.");
    return { identifier, password: input.password.slice(0, 200) };
  })
  .handler(async ({ data }) => {
    const GENERIC = "Nama akun/email atau kata sandi salah.";
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { createClient } = await import("@supabase/supabase-js");

    let email = data.identifier;
    if (!data.identifier.includes("@")) {
      const key = data.identifier.toLowerCase();
      const { data: byUser } = await supabaseAdmin.from("profiles").select("id").ilike("username", key.replace(/[%_]/g, "\\$&")).limit(2);
      let ids = (byUser ?? []).map((r: any) => r.id as string);
      if (ids.length === 0) {
        const { data: byName } = await supabaseAdmin.from("profiles").select("id").ilike("full_name", key.replace(/[%_]/g, "\\$&")).limit(3);
        ids = (byName ?? []).map((r: any) => r.id as string);
      }
      if (ids.length === 0) return { ok: false as const, error: GENERIC };
      if (ids.length > 1) return { ok: false as const, error: "Ada lebih dari satu akun dengan nama itu. Masuk memakai email atau nama akun." };
      const { data: u } = await supabaseAdmin.auth.admin.getUserById(ids[0]);
      if (!u?.user?.email) return { ok: false as const, error: GENERIC };
      email = u.user.email;
    }

    const url = process.env.SUPABASE_URL;
    const anon = process.env.SUPABASE_PUBLISHABLE_KEY;
    if (!url || !anon) return { ok: false as const, error: "Server belum dikonfigurasi." };
    const client = createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: res, error } = await client.auth.signInWithPassword({ email, password: data.password });
    if (error || !res.session) return { ok: false as const, error: GENERIC };
    return { ok: true as const, access_token: res.session.access_token, refresh_token: res.session.refresh_token };
  });
