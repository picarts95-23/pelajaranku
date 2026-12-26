import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, ClipboardList, Download, Lightbulb, AlertTriangle, ListChecks, Star, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Block, Chapter } from "@/content/tahsin/content";
import { CHAPTERS } from "@/content/tahsin/index";
import { DIAGRAMS } from "@/content/tahsin/diagrams";
import { JENIS_LABEL, LATIHAN, isiBenar, type Soal } from "@/content/tahsin/latihan";
import { cn } from "@/lib/utils";

const ARABIC_FONT = "'Amiri','Noto Naskh Arabic','Traditional Arabic',serif";
const AR = /[\u0600-\u06FF]/;

const BOX = {
  tip: { cls: "border-theme-emerald-500/40 bg-theme-emerald-500/10", Icon: Lightbulb, color: "text-theme-emerald-700" },
  warn: { cls: "border-theme-amber-500/50 bg-theme-amber-500/10", Icon: AlertTriangle, color: "text-theme-amber-700" },
  key: { cls: "border-primary/40 bg-primary/10", Icon: Star, color: "text-primary-ink" },
} as const;

/** Teks yang sebagian besar Arab ditampilkan dengan huruf Arab yang lebih besar. */
function Txt({ s, className }: { s: string; className?: string }) {
  const arabicChars = (s.match(/[\u0600-\u06FF]/g) ?? []).length;
  if (arabicChars > 0 && arabicChars >= s.replace(/[\s\u064B-\u065F]/g, "").length * 0.5) {
    return <span dir="rtl" lang="ar" style={{ fontFamily: ARABIC_FONT }} className={cn("text-lg leading-loose", className)}>{s}</span>;
  }
  return <span className={className}>{s}</span>;
}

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
    case "contoh":
      return (
        <div className="overflow-hidden rounded-2xl border-2 border-border">
          {b.title && <div className="bg-muted/60 px-3 py-2 font-display text-sm font-bold">{b.title}</div>}
          <ul className="divide-y divide-border">
            {b.rows.map(([ar, ket], i) => (
              <li key={i} className="grid gap-x-3 px-3 py-2 sm:grid-cols-2 sm:items-center">
                <span dir="rtl" lang="ar" style={{ fontFamily: ARABIC_FONT }} className="text-right text-xl leading-loose sm:text-2xl">{ar}</span>
                <span className="text-xs text-muted-foreground sm:text-sm">{ket}</span>
              </li>
            ))}
          </ul>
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
                      {AR.test(c) && c.length < 14 ? <span dir="rtl" lang="ar" style={{ fontFamily: ARABIC_FONT }} className="text-xl">{c}</span> : c}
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

/* ---------------------------- Latihan ---------------------------- */

const optCls = (right: boolean, wrong: boolean) =>
  cn("flex items-center justify-between gap-2 rounded-xl border-2 px-3 py-2 text-left text-sm transition-colors",
    right ? "border-theme-emerald-500 bg-theme-emerald-500/15" : wrong ? "border-destructive bg-destructive/10" : "border-border bg-muted/30 hover:border-primary");

function Mark({ ok }: { ok: boolean }) {
  return ok ? <CheckCircle2 className="size-4 shrink-0 text-theme-emerald-700" /> : <XCircle className="size-4 shrink-0 text-destructive" />;
}

function Pertanyaan({ s, no, onDone }: { s: Soal; no: number; onDone: (ok: boolean) => void }) {
  const [sel, setSel] = useState<number | null>(null);
  const [txt, setTxt] = useState("");
  const [checked, setChecked] = useState(false);
  const [show, setShow] = useState(false);
  const [match, setMatch] = useState<Record<number, string>>({});

  const head = <p className="mb-2 font-semibold leading-snug"><span className="mr-1">{no}.</span><Txt s={s.q} /></p>;

  if (s.k === "pg") {
    return (
      <div>
        {head}
        <div className="grid gap-2 sm:grid-cols-2">
          {s.o.map((o, k) => {
            const answered = sel !== null;
            return (
              <button key={k} type="button" disabled={answered} onClick={() => { setSel(k); onDone(k === s.a); }} className={optCls(answered && k === s.a, answered && k === sel && k !== s.a)}>
                <Txt s={o} />
                {answered && k === s.a && <CheckCircle2 className="size-4 shrink-0 text-theme-emerald-700" />}
                {answered && k === sel && k !== s.a && <XCircle className="size-4 shrink-0 text-destructive" />}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (s.k === "bs") {
    return (
      <div>
        {head}
        <div className="grid grid-cols-2 gap-2">
          {[true, false].map((v) => {
            const answered = sel !== null;
            const picked = sel === (v ? 1 : 0);
            return (
              <button key={String(v)} type="button" disabled={answered} onClick={() => { setSel(v ? 1 : 0); onDone(v === s.a); }} className={optCls(answered && v === s.a, answered && picked && v !== s.a)}>
                <span>{v ? "Benar" : "Salah"}</span>
              </button>
            );
          })}
        </div>
        {sel !== null && s.w && <p className="mt-1.5 text-xs text-muted-foreground">{s.w}</p>}
      </div>
    );
  }

  if (s.k === "isian") {
    const ok = checked && isiBenar(s, txt);
    return (
      <div>
        {head}
        <div className="flex gap-2">
          <input value={txt} disabled={checked} onChange={(e) => setTxt(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && txt.trim() && !checked) { setChecked(true); onDone(isiBenar(s, txt)); } }}
            placeholder="Ketik jawaban" className="min-w-0 flex-1 rounded-xl border-2 border-border bg-background px-3 py-2 text-sm" />
          <Button size="sm" disabled={checked || !txt.trim()} onClick={() => { setChecked(true); onDone(isiBenar(s, txt)); }}>Periksa</Button>
        </div>
        {checked && (
          <p className={cn("mt-1.5 flex items-center gap-1.5 text-sm", ok ? "text-theme-emerald-700" : "text-destructive")}>
            <Mark ok={ok} /> {ok ? "Benar" : <>Kunci: <Txt s={s.a[0]} className="font-semibold" /></>}
          </p>
        )}
      </div>
    );
  }

  if (s.k === "jodoh") {
    const order = s.r.map((t, j) => ({ t, j })).sort((a, b) => ((a.j * 5 + 2) % 7) - ((b.j * 5 + 2) % 7)).map((x) => x.t);
    const options = Array.from(new Set(order));
    const allPicked = s.l.every((_, i) => match[i]);
    const results = s.l.map((_, i) => match[i] === s.r[i]);
    return (
      <div>
        {head}
        <div className="grid gap-2">
          {s.l.map((l, i) => (
            <div key={i} className="grid items-center gap-2 sm:grid-cols-2">
              <div className="rounded-xl bg-muted/40 px-3 py-2 text-sm"><Txt s={l} /></div>
              <div className="flex items-center gap-2">
                <select value={match[i] ?? ""} disabled={checked} onChange={(e) => setMatch({ ...match, [i]: e.target.value })} className="min-w-0 flex-1 rounded-xl border-2 border-border bg-background px-2 py-2 text-sm">
                  <option value="">Pilih pasangan</option>
                  {options.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
                {checked && <Mark ok={results[i]} />}
              </div>
            </div>
          ))}
        </div>
        {!checked ? (
          <Button size="sm" className="mt-2" disabled={!allPicked} onClick={() => { setChecked(true); onDone(results.every(Boolean)); }}>Periksa</Button>
        ) : (
          !results.every(Boolean) && (
            <ul className="mt-2 space-y-0.5 text-xs text-muted-foreground">
              {s.l.map((l, i) => <li key={i}><Txt s={l} /> → <Txt s={s.r[i]} className="font-semibold" /></li>)}
            </ul>
          )
        )}
      </div>
    );
  }

  return (
    <div>
      {head}
      <textarea value={txt} onChange={(e) => setTxt(e.target.value)} rows={3} placeholder="Tulis jawaban atau catatan praktik Anda" className="w-full rounded-xl border-2 border-border bg-background px-3 py-2 text-sm" />
      <Button size="sm" variant="outline" className="mt-2" onClick={() => setShow(!show)}>{show ? "Sembunyikan kunci" : "Lihat kunci"}</Button>
      {show && <p className="mt-2 rounded-xl bg-primary/10 p-2.5 text-sm leading-relaxed"><Txt s={s.a} /></p>}
    </div>
  );
}

function LatihanBab({ chapter }: { chapter: Chapter }) {
  const soal = LATIHAN[chapter.id] ?? [];
  const [res, setRes] = useState<Record<number, boolean>>({});
  const [round, setRound] = useState(0);
  const auto = useMemo(() => soal.filter((s) => s.k !== "uraian").length, [soal]);
  const answered = Object.keys(res).length;
  const score = Object.values(res).filter(Boolean).length;
  useEffect(() => { setRes({}); setRound((r) => r + 1); }, [chapter.id]);

  return (
    <div className="grid gap-4">
      <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-border bg-card/95 px-3 py-2 backdrop-blur">
        <span className="font-display text-sm font-bold">Terjawab {answered} / {auto} · Skor {score}</span>
        <Button size="sm" variant="outline" onClick={() => { setRes({}); setRound(round + 1); }}>Ulangi</Button>
      </div>
      {soal.map((s, i) => {
        const prev = soal[i - 1];
        return (
          <div key={`${round}-${i}`} className="grid gap-1">
            {(!prev || prev.k !== s.k) && <div className="mt-2 border-b-2 border-border pb-1 font-display text-sm font-bold text-primary-ink">{JENIS_LABEL[s.k]}</div>}
            <div className="rounded-2xl border-2 border-border bg-card p-3 sm:p-4">
              <Pertanyaan s={s} no={i + 1} onDone={(ok) => setRes((r) => ({ ...r, [i]: ok }))} />
            </div>
          </div>
        );
      })}
      {answered >= auto && auto > 0 && (
        <div className="rounded-2xl bg-primary/10 p-3 text-center font-display font-bold">Skor akhir (soal otomatis): {score} / {auto}</div>
      )}
    </div>
  );
}

/* ---------------------------- Halaman utama ---------------------------- */

type View = { t: "toc" } | { t: "bab"; i: number; sec?: string } | { t: "latihan"; i: number };

export function TahsinViewer() {
  const [view, setView] = useState<View>({ t: "toc" });
  const go = (v: View) => { setView(v); if (typeof window !== "undefined") window.scrollTo({ top: 0 }); };

  useEffect(() => {
    if (view.t !== "bab" || !view.sec) return;
    const el = document.getElementById(view.sec);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [view]);

  if (view.t === "toc") {
    return (
      <div className="mx-auto grid max-w-3xl gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold sm:text-2xl">Daftar Isi</h2>
          <a href="/modul/tajwid-praktis.pdf" download className="inline-flex items-center gap-2 rounded-2xl border-2 border-border bg-card px-4 py-2 font-display text-sm font-bold shadow-card-rpg hover:border-primary">
            <Download className="size-4" /> Unduh PDF
          </a>
        </div>

        <div className="font-display text-sm font-bold uppercase tracking-wide text-muted-foreground">Bagian 1 · Materi</div>
        {CHAPTERS.map((c, i) => (
          <section key={c.id} className="rounded-3xl border-2 border-border bg-card p-3.5 shadow-card-rpg sm:p-5">
            <button type="button" onClick={() => go({ t: "bab", i })} className="group flex w-full items-start gap-3 text-left">
              <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-gradient-magic font-display text-xs font-bold text-primary-foreground sm:size-12">{c.no.length > 4 ? "+" : c.no}</div>
              <div className="min-w-0 flex-1">
                <div className="font-display text-base font-bold leading-snug sm:text-lg">{c.no.length > 4 ? "" : `Pelajaran ${c.no}: `}{c.title}</div>
              </div>
              <ArrowRight className="mt-1 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1" />
            </button>
            <ul className="mt-2 grid gap-x-4 gap-y-0.5 pl-14 text-sm sm:grid-cols-2">
              {c.sections.map((s) => (
                <li key={s.id}><button type="button" onClick={() => go({ t: "bab", i, sec: `${c.id}-${s.id}` })} className="text-left text-muted-foreground hover:text-primary hover:underline">{s.title}</button></li>
              ))}
            </ul>
          </section>
        ))}

        <div className="mt-2 font-display text-sm font-bold uppercase tracking-wide text-muted-foreground">Bagian 2 · Latihan (halaman akhir)</div>
        <section className="rounded-3xl border-2 border-border bg-card p-3.5 shadow-card-rpg sm:p-5">
          <p className="mb-2 text-sm text-muted-foreground">Tiap pelajaran memiliki latihan sendiri dengan beragam bentuk soal: pilihan ganda, benar/salah, isian, menjodohkan, dan uraian/praktik. Jawaban diperiksa langsung dan kunci tampil setelah menjawab.</p>
          <ul className="grid gap-2">
            {CHAPTERS.map((c, i) => (
              <li key={c.id}>
                <button type="button" onClick={() => go({ t: "latihan", i })} className="flex w-full items-center gap-3 rounded-2xl border-2 border-border bg-muted/30 px-3 py-2 text-left hover:border-primary">
                  <ListChecks className="size-5 shrink-0 text-primary-ink" />
                  <span className="min-w-0 flex-1 text-sm font-semibold">Latihan {c.no.length > 4 ? c.title : `Pelajaran ${c.no}`}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">{(LATIHAN[c.id] ?? []).length} soal</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
        <p className="text-center text-xs text-muted-foreground">Bab Pendalaman akan dilengkapi sesuai buku rujukan.</p>
      </div>
    );
  }

  const idx = view.i;
  const c = CHAPTERS[idx];
  const nav = (
    <div className="flex items-center justify-between gap-2">
      <Button variant="outline" disabled={idx === 0} onClick={() => go({ t: view.t, i: idx - 1 } as View)}><ArrowLeft className="size-4" /> Sebelumnya</Button>
      <Button disabled={idx === CHAPTERS.length - 1} onClick={() => go({ t: view.t, i: idx + 1 } as View)}>Berikutnya <ArrowRight className="size-4" /></Button>
    </div>
  );

  if (view.t === "latihan") {
    return (
      <article className="mx-auto grid max-w-3xl gap-4">
        <div className="flex items-center justify-between gap-2">
          <Button size="sm" variant="ghost" onClick={() => go({ t: "toc" })}><ArrowLeft className="size-4" /> Daftar isi</Button>
          <Button size="sm" variant="outline" onClick={() => go({ t: "bab", i: idx })}>Buka materi</Button>
        </div>
        <header className="rounded-3xl border-2 border-border bg-gradient-hero p-4 text-primary-foreground shadow-magic sm:p-6">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider opacity-80"><ClipboardList className="size-4" /> Latihan</div>
          <h2 className="mt-1 font-display text-xl font-bold leading-tight sm:text-2xl">{c.no.length > 4 ? c.title : `Pelajaran ${c.no}: ${c.title}`}</h2>
          <div className="mt-1 text-sm opacity-90">{(LATIHAN[c.id] ?? []).length} soal</div>
        </header>
        <LatihanBab chapter={c} />
        {nav}
      </article>
    );
  }

  return (
    <article className="mx-auto grid max-w-3xl gap-5">
      <div className="flex items-center justify-between gap-2">
        <Button size="sm" variant="ghost" onClick={() => go({ t: "toc" })}><ArrowLeft className="size-4" /> Daftar isi</Button>
        <span className="text-xs text-muted-foreground">{c.no.length > 4 ? c.title : `Pelajaran ${c.no} dari ${CHAPTERS.length - 1}`}</span>
      </div>
      <header className="rounded-3xl border-2 border-border bg-gradient-hero p-4 text-primary-foreground shadow-magic sm:p-6">
        <div className="text-xs font-semibold uppercase tracking-wider opacity-80">{c.no.length > 4 ? c.no : `Pelajaran ${c.no}`}</div>
        <h2 className="mt-1 font-display text-xl font-bold leading-tight sm:text-3xl">{c.title}</h2>
        <div className="mt-3 text-sm font-semibold opacity-90">Tujuan belajar</div>
        <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm opacity-95">{c.goals.map((g) => <li key={g}>{g}</li>)}</ul>
      </header>
      <nav aria-label="Isi pelajaran" className="rounded-2xl border-2 border-border bg-card p-3">
        <div className="mb-1 font-display text-sm font-bold">Isi pelajaran ini</div>
        <ul className="grid gap-x-4 gap-y-0.5 text-sm sm:grid-cols-2">
          {c.sections.map((s) => (
            <li key={s.id}><a href={`#${c.id}-${s.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(`${c.id}-${s.id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }); }} className="text-muted-foreground hover:text-primary hover:underline">{s.title}</a></li>
          ))}
        </ul>
      </nav>
      {c.sections.map((s) => (
        <section key={s.id} id={`${c.id}-${s.id}`} className="grid scroll-mt-20 gap-3 rounded-3xl border-2 border-border bg-card p-3.5 shadow-card-rpg sm:p-5">
          <h3 className="font-display text-lg font-bold leading-snug">{s.title}</h3>
          {s.blocks.map((b, i) => <BlockView key={i} b={b} />)}
        </section>
      ))}
      <Button variant="outline" onClick={() => go({ t: "latihan", i: idx })} className="justify-self-start"><ListChecks className="size-4" /> Kerjakan latihan bab ini ({(LATIHAN[c.id] ?? []).length} soal)</Button>
      {nav}
    </article>
  );
}
