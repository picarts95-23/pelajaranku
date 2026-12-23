import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpenCheck, CheckCircle2, Download, Lightbulb, AlertTriangle, Star, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CHAPTERS_1_2, type Block, type Chapter } from "@/content/tahsin/content";
import { CHAPTERS_3_8 } from "@/content/tahsin/bab-3-8";
import { DIAGRAMS } from "@/content/tahsin/diagrams";
import { cn } from "@/lib/utils";

const CHAPTERS: Chapter[] = [...CHAPTERS_1_2, ...CHAPTERS_3_8];
const KEY = "pelajaranku:tahsin-bab";
const ARABIC_FONT = "'Amiri','Noto Naskh Arabic','Traditional Arabic',serif";

const BOX = {
  tip: { cls: "border-theme-emerald-500/40 bg-theme-emerald-500/10", Icon: Lightbulb, color: "text-theme-emerald-700" },
  warn: { cls: "border-theme-amber-500/50 bg-theme-amber-500/10", Icon: AlertTriangle, color: "text-theme-amber-700" },
  key: { cls: "border-primary/40 bg-primary/10", Icon: Star, color: "text-primary-ink" },
} as const;

function BlockView({ b }: { b: Block }) {
  switch (b.t) {
    case "p":
      return <p className="leading-relaxed text-foreground/90">{b.text}</p>;
    case "h":
      return <h4 className="font-display text-base font-bold">{b.text}</h4>;
    case "list": {
      const L = b.ordered ? "ol" : "ul";
      return <L className={cn("space-y-1.5 pl-5 leading-relaxed", b.ordered ? "list-decimal" : "list-disc")}>{b.items.map((i) => <li key={i}>{i}</li>)}</L>;
    }
    case "arab":
      return (
        <div className="rounded-2xl border-2 border-border bg-muted/30 p-3 text-center sm:p-4">
          <div dir="rtl" lang="ar" style={{ fontFamily: ARABIC_FONT }} className="text-2xl leading-loose sm:text-3xl">{b.text}</div>
          {b.latin && <div className="mt-1 text-sm italic text-muted-foreground">{b.latin}</div>}
          {b.arti && <div className="text-sm">{b.arti}</div>}
        </div>
      );
    case "box": {
      const { cls, Icon, color } = BOX[b.kind];
      return (
        <div className={cn("rounded-2xl border-2 p-3 sm:p-4", cls)}>
          <div className={cn("mb-1 flex items-center gap-2 font-display text-sm font-bold", color)}><Icon className="size-4 shrink-0" /> {b.title}</div>
          <p className="text-sm leading-relaxed">{b.text}</p>
        </div>
      );
    }
    case "table":
      return (
        <div className="app-table-scroll overflow-x-auto rounded-2xl border-2 border-border" tabIndex={0} role="region" aria-label="Tabel">
          <table className="w-full text-sm">
            <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>{b.head.map((h) => <th key={h} className="px-3 py-2">{h}</th>)}</tr>
            </thead>
            <tbody>
              {b.rows.map((r, i) => (
                <tr key={i} className="border-t border-border">
                  {r.map((c, j) => (
                    <td key={j} className="px-3 py-2 align-top">
                      {/[\u0600-\u06FF]/.test(c) && c.length < 14 ? <span dir="rtl" lang="ar" style={{ fontFamily: ARABIC_FONT }} className="text-xl">{c}</span> : c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "img":
      return (
        <figure className="overflow-hidden rounded-2xl border-2 border-border bg-card">
          <img src={`/modul/img/${b.src}`} alt={b.alt} loading="lazy" className="h-auto w-full" onError={(e) => { (e.currentTarget.closest("figure") as HTMLElement | null)?.style.setProperty("display", "none"); }} />
          {b.caption && <figcaption className="px-3 py-2 text-center text-xs text-muted-foreground">{b.caption}</figcaption>}
        </figure>
      );
    case "svg":
      return (
        <figure className="overflow-hidden rounded-2xl border-2 border-border bg-card">
          <div className="[&_svg]:h-auto [&_svg]:w-full" dangerouslySetInnerHTML={{ __html: DIAGRAMS[b.name] ?? "" }} />
          {b.caption && <figcaption className="px-3 py-2 text-center text-xs text-muted-foreground">{b.caption}</figcaption>}
        </figure>
      );
  }
}

function Quiz({ chapter }: { chapter: Chapter }) {
  const [picked, setPicked] = useState<Record<number, number>>({});
  useEffect(() => setPicked({}), [chapter.id]);
  const done = Object.keys(picked).length === chapter.quiz.length;
  const score = chapter.quiz.filter((q, i) => picked[i] === q.answer).length;
  return (
    <section className="rounded-3xl border-2 border-border bg-card p-3.5 shadow-card-rpg sm:p-5">
      <h3 className="mb-3 flex items-center gap-2 font-display text-lg font-bold"><BookOpenCheck className="size-5" /> Latihan Singkat</h3>
      <ol className="space-y-4">
        {chapter.quiz.map((q, i) => {
          const sel = picked[i];
          const answered = sel !== undefined;
          return (
            <li key={i}>
              <p className="mb-2 font-semibold leading-snug">{i + 1}. {q.q}</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {q.options.map((o, k) => {
                  const right = answered && k === q.answer;
                  const wrong = answered && k === sel && k !== q.answer;
                  return (
                    <button key={k} type="button" disabled={answered} onClick={() => setPicked({ ...picked, [i]: k })}
                      className={cn("flex items-center justify-between gap-2 rounded-xl border-2 px-3 py-2 text-left text-sm transition-colors",
                        right ? "border-theme-emerald-500 bg-theme-emerald-500/15" : wrong ? "border-destructive bg-destructive/10" : "border-border bg-muted/30 hover:border-primary")}>
                      <span>{o}</span>
                      {right && <CheckCircle2 className="size-4 shrink-0 text-theme-emerald-700" />}
                      {wrong && <XCircle className="size-4 shrink-0 text-destructive" />}
                    </button>
                  );
                })}
              </div>
              {answered && <p className="mt-1.5 text-xs text-muted-foreground">{q.why}</p>}
            </li>
          );
        })}
      </ol>
      {done && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-primary/10 p-3">
          <span className="font-display font-bold">Skor: {score} / {chapter.quiz.length}</span>
          <Button size="sm" variant="outline" onClick={() => setPicked({})}>Ulangi</Button>
        </div>
      )}
    </section>
  );
}

export function TahsinViewer() {
  const [idx, setIdx] = useState<number | null>(null);
  const open = (i: number | null) => {
    setIdx(i);
    try { if (i !== null) localStorage.setItem(KEY, String(i)); } catch { /* ignore */ }
    if (typeof window !== "undefined") window.scrollTo({ top: 0 });
  };

  if (idx === null) {
    return (
      <div className="mx-auto grid max-w-3xl gap-3">
        <a href="/modul/tajwid-praktis.pdf" download className="inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-border bg-card px-4 py-2.5 font-display text-sm font-bold shadow-card-rpg hover:border-primary sm:justify-self-end">
          <Download className="size-4" /> Unduh PDF
        </a>
        {CHAPTERS.map((c, i) => (
          <button key={c.id} type="button" onClick={() => open(i)} className="group flex items-start gap-3 rounded-3xl border-2 border-border bg-card p-3.5 text-left shadow-card-rpg transition-all hover:-translate-y-0.5 hover:border-primary sm:p-5">
            <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-gradient-magic font-display text-sm font-bold text-primary-foreground sm:size-12">{c.no}</div>
            <div className="min-w-0 flex-1">
              <div className="font-display text-base font-bold leading-snug sm:text-lg">{c.title}</div>
              <ul className="mt-1 list-disc pl-4 text-xs leading-relaxed text-muted-foreground sm:text-sm">{c.goals.slice(0, 2).map((g) => <li key={g}>{g}</li>)}</ul>
            </div>
            <ArrowRight className="mt-1 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1" />
          </button>
        ))}
        <p className="text-center text-xs text-muted-foreground">Bab Pendalaman akan dilengkapi sesuai buku rujukan.</p>
      </div>
    );
  }

  const c = CHAPTERS[idx];
  return (
    <article className="mx-auto grid max-w-3xl gap-5">
      <div className="flex items-center justify-between gap-2">
        <Button size="sm" variant="ghost" onClick={() => open(null)}><ArrowLeft className="size-4" /> Daftar bab</Button>
        <span className="text-xs text-muted-foreground">Pelajaran {c.no} dari {CHAPTERS.length}</span>
      </div>
      <header className="rounded-3xl border-2 border-border bg-gradient-hero p-4 text-primary-foreground shadow-magic sm:p-6">
        <div className="text-xs font-semibold uppercase tracking-wider opacity-80">Pelajaran {c.no}</div>
        <h2 className="mt-1 font-display text-xl font-bold leading-tight sm:text-3xl">{c.title}</h2>
        <div className="mt-3 text-sm font-semibold opacity-90">Tujuan belajar</div>
        <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm opacity-95">{c.goals.map((g) => <li key={g}>{g}</li>)}</ul>
      </header>
      {c.sections.map((s) => (
        <section key={s.id} className="grid gap-3 rounded-3xl border-2 border-border bg-card p-3.5 shadow-card-rpg sm:p-5">
          <h3 className="font-display text-lg font-bold leading-snug">{s.title}</h3>
          {s.blocks.map((b, i) => <BlockView key={i} b={b} />)}
        </section>
      ))}
      <Quiz chapter={c} />
      <div className="flex items-center justify-between gap-2">
        <Button variant="outline" disabled={idx === 0} onClick={() => open(idx - 1)}><ArrowLeft className="size-4" /> Sebelumnya</Button>
        <Button disabled={idx === CHAPTERS.length - 1} onClick={() => open(idx + 1)}>Berikutnya <ArrowRight className="size-4" /></Button>
      </div>
    </article>
  );
}
