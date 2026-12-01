import { createFileRoute } from "@tanstack/react-router";

// TEMPORARY migration endpoint: lists every file in three private buckets with
// short-lived signed URLs. Gated by a SHA-256-hashed token. Delete after migration.
const TOKEN_HASH = "5127959673865bf2f8c51513ad9c264269a81234933e78e26cfc207ff649b9eb";
const BUCKETS = ["answer-images", "voice-answers", "lesson-media"] as const;

async function sha256Hex(value: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function timingSafeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export const Route = createFileRoute("/api/public/export-storage-links")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const token = request.headers.get("x-migration-token") ?? "";
        if (!token || !timingSafeEqual(await sha256Hex(token), TOKEN_HASH)) {
          return Response.json({ error: "unauthorized" }, { status: 401 });
        }
        try {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const items: { bucket: string; path: string; size: number | null; url: string | null }[] = [];

          for (const bucket of BUCKETS) {
            const files: { path: string; size: number | null }[] = [];
            const walk = async (prefix: string): Promise<void> => {
              for (let offset = 0; ; offset += 1000) {
                const { data, error } = await supabaseAdmin.storage
                  .from(bucket)
                  .list(prefix, { limit: 1000, offset, sortBy: { column: "name", order: "asc" } });
                if (error) throw new Error(`list ${bucket}: ${error.message}`);
                for (const entry of data ?? []) {
                  const full = prefix ? `${prefix}/${entry.name}` : entry.name;
                  if (entry.id === null) await walk(full);
                  else {
                    const size = (entry.metadata as { size?: number } | null)?.size;
                    files.push({ path: full, size: typeof size === "number" ? size : null });
                  }
                }
                if (!data || data.length < 1000) break;
              }
            };
            await walk("");

            for (let i = 0; i < files.length; i += 100) {
              const chunk = files.slice(i, i + 100);
              const { data, error } = await supabaseAdmin.storage
                .from(bucket)
                .createSignedUrls(chunk.map((f) => f.path), 7200);
              if (error) throw new Error(`sign ${bucket}: ${error.message}`);
              const byPath = new Map((data ?? []).map((d) => [d.path, d.signedUrl]));
              for (const f of chunk) items.push({ bucket, path: f.path, size: f.size, url: byPath.get(f.path) ?? null });
            }
          }
          return Response.json({ count: items.length, items });
        } catch (e) {
          return Response.json({ error: e instanceof Error ? e.message : "failed" }, { status: 500 });
        }
      },
    },
  },
});
