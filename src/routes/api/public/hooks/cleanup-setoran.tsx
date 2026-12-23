// Menghapus rekaman setoran suara yang sudah melewati batas simpan (15/30 hari setelah dinilai,
// atau 60 hari bila tak pernah dinilai). Nilai & catatan koreksi tetap tersimpan; hanya file audio dihapus.
// Dipanggil harian oleh GitHub Actions dengan header x-cleanup-token (secret CLEANUP_TOKEN).
import { createFileRoute } from "@tanstack/react-router";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

export const Route = createFileRoute("/api/public/hooks/cleanup-setoran")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const expected = process.env.CLEANUP_TOKEN || "";
        const given = request.headers.get("x-cleanup-token") || "";
        if (expected.length < 24 || given.length !== expected.length) return json({ error: "Unauthorized" }, 401);
        let diff = 0;
        for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ given.charCodeAt(i);
        if (diff !== 0) return json({ error: "Unauthorized" }, 401);

        try {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const db = supabaseAdmin as any;
          const { data, error } = await db
            .from("tahfidz_setoran")
            .select("id, audio_path")
            .not("audio_path", "is", null)
            .lt("audio_expires_at", new Date().toISOString())
            .limit(200);
          if (error) throw error;
          const rows = (data ?? []) as { id: string; audio_path: string }[];
          if (rows.length === 0) return json({ success: true, deleted: 0 });

          const { error: rmErr } = await supabaseAdmin.storage.from("setoran-suara").remove(rows.map((r) => r.audio_path));
          if (rmErr) throw rmErr;
          const { error: upErr } = await db
            .from("tahfidz_setoran")
            .update({ audio_path: null, audio_deleted_at: new Date().toISOString() })
            .in("id", rows.map((r) => r.id));
          if (upErr) throw upErr;
          return json({ success: true, deleted: rows.length });
        } catch (e) {
          const message = e instanceof Error ? e.message : "Cleanup failed";
          console.error("[cleanup-setoran]", message);
          return json({ success: false, error: message }, 500);
        }
      },
    },
  },
});
