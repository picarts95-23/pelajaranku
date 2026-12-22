import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { cloudflareAiConfigured, cloudflareChat, extractJson } from "./cloudflare-ai";

type Input = { subject: string; grade: string; topic: string; count: number };

const SCHEMA = {
  type: "object", additionalProperties: false, required: ["objectives"],
  properties: { objectives: { type: "array", items: { type: "object", additionalProperties: false, required: ["code", "description"], properties: { code: { type: "string" }, description: { type: "string" } } } } },
} as const;

export const draftObjectives = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: Input): Input => {
    const subject = String(d?.subject ?? "").trim().slice(0, 100);
    if (!subject) throw new Error("Mata pelajaran wajib diisi");
    return { subject, grade: String(d?.grade ?? "").slice(0, 60), topic: String(d?.topic ?? "").slice(0, 1500), count: Math.min(10, Math.max(1, Number(d?.count) || 5)) };
  })
  .handler(async ({ data }): Promise<{ objectives: { code: string; description: string }[]; error?: string }> => {
    const prompt = `Susun ${data.count} Tujuan Pembelajaran (TP) Kurikulum Merdeka dalam Bahasa Indonesia.
Mata pelajaran: ${data.subject}
Kelas/Fase: ${data.grade || "-"}
Materi/Capaian Pembelajaran: ${data.topic || "-"}
Aturan: setiap TP diawali kata kerja operasional terukur (mis. menjelaskan, menganalisis, menghitung), satu kalimat ringkas tanpa kata "Peserta didik mampu" dan tanpa titik di akhir. "code" berformat TP1, TP2, dst. Kembalikan JSON.`;
    const SYS = "Kamu ahli kurikulum sekolah Indonesia.";
    const clean = (raw: any) => (raw?.objectives ?? [])
      .map((o: any) => ({ code: String(o.code ?? "").trim().slice(0, 20), description: String(o.description ?? "").trim().slice(0, 500) }))
      .filter((o: any) => o.description);
    const geminiKey = process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY;
    let list: { code: string; description: string }[] = [];
    let rate = false;
    if (geminiKey) {
      try {
        const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent", {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": geminiKey },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: SYS }] },
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json", responseJsonSchema: SCHEMA },
          }),
        });
        if (r.status === 429) rate = true;
        else if (!r.ok) console.error("draftObjectives gemini", r.status, await r.text());
        else {
          const j: any = await r.json();
          const text = (j.candidates?.[0]?.content?.parts ?? []).map((p: any) => p.text ?? "").join("");
          list = clean(JSON.parse(text || "{}"));
        }
      } catch (e) {
        console.error("draftObjectives", e);
      }
    }
    if (!list.length && cloudflareAiConfigured()) {
      try {
        const text = await cloudflareChat({
          system: SYS,
          messages: [{ role: "user", content: `${prompt}\n\nBalas HANYA dengan satu objek JSON valid tanpa markdown: {"objectives":[{"code":"TP1","description":"..."}]}` }],
        });
        list = clean(extractJson(text));
      } catch (e) {
        console.error("draftObjectives cloudflare", e);
      }
    }
    if (!list.length) {
      if (!geminiKey && !cloudflareAiConfigured()) return { objectives: [], error: "Fitur AI belum aktif. Admin perlu mengisi GOOGLE_API_KEY (Gemini)." };
      if (rate) return { objectives: [], error: "Kuota AI hari ini sedang penuh. Coba lagi sebentar." };
      return { objectives: [], error: "AI belum menghasilkan TP. Coba lagi." };
    }
    return { objectives: list.slice(0, data.count) };
  });
