// Membuat public/modul/tajwid-praktis.pdf dari konten yang sama dengan aplikasi.
// Jalankan: node --experimental-strip-types scripts/build-modul-pdf.mjs  (butuh Google Chrome)
import { writeFileSync, mkdirSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const { CHAPTERS_1_2 } = await import(pathToFileURL(path.join(root, "src/content/tahsin/content.ts")).href);
const { CHAPTERS_3_8 } = await import(pathToFileURL(path.join(root, "src/content/tahsin/bab-3-8.ts")).href);
const CHAPTERS = [...CHAPTERS_1_2, ...CHAPTERS_3_8];
const { DIAGRAMS } = await import(pathToFileURL(path.join(root, "src/content/tahsin/diagrams.ts")).href);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const hasAr = (s) => /[\u0600-\u06FF]/.test(s) && s.length < 14;

const block = (b) => {
  switch (b.t) {
    case "p": return `<p>${esc(b.text)}</p>`;
    case "h": return `<h4>${esc(b.text)}</h4>`;
    case "list": { const tag = b.ordered ? "ol" : "ul"; return `<${tag}>${b.items.map((i) => `<li>${esc(i)}</li>`).join("")}</${tag}>`; }
    case "arab": return `<div class="arab"><div class="ar" dir="rtl" lang="ar">${esc(b.text)}</div>${b.latin ? `<div class="lt">${esc(b.latin)}</div>` : ""}${b.arti ? `<div>${esc(b.arti)}</div>` : ""}</div>`;
    case "box": return `<div class="box ${b.kind}"><b>${esc(b.title)}</b><br>${esc(b.text)}</div>`;
    case "table": return `<table><thead><tr>${b.head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${b.rows.map((r) => `<tr>${r.map((c) => `<td>${hasAr(c) ? `<span class="ar" dir="rtl" lang="ar">${esc(c)}</span>` : esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    case "svg": return `<figure>${DIAGRAMS[b.name] ?? ""}${b.caption ? `<figcaption>${esc(b.caption)}</figcaption>` : ""}</figure>`;
    case "img": return existsSync(path.join(root, "public/modul/img", b.src)) ? `<figure><img src="${pathToFileURL(path.join(root, "public/modul/img", b.src)).href}" alt="${esc(b.alt)}" style="max-width:100%">${b.caption ? `<figcaption>${esc(b.caption)}</figcaption>` : ""}</figure>` : "";
    default: return "";
  }
};

const chapters = CHAPTERS.map((c) => `
<section class="chapter">
  <div class="kicker">Pelajaran ${esc(c.no)}</div><h1>${esc(c.title)}</h1>
  <div class="goals"><b>Tujuan belajar</b><ul>${c.goals.map((g) => `<li>${esc(g)}</li>`).join("")}</ul></div>
  ${c.sections.map((s) => `<h2>${esc(s.title)}</h2>${s.blocks.map(block).join("")}`).join("")}
  <h2>Latihan Singkat</h2>
  <ol class="quiz">${c.quiz.map((q) => `<li><p>${esc(q.q)}</p><ul class="opts">${q.options.map((o, i) => `<li>${"abcd"[i]}. ${esc(o)}</li>`).join("")}</ul><p class="key">Jawaban: ${"abcd"[q.answer]}. ${esc(q.why)}</p></li>`).join("")}</ol>
</section>`).join("");

const html = `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Modul Tahsin — Tajwid Praktis</title>
<style>
@page { size: A4; margin: 16mm 14mm; }
body { font-family: system-ui, "Segoe UI", Roboto, sans-serif; color: #1c2b24; font-size: 11pt; line-height: 1.55; }
.cover { height: 250mm; display: grid; place-content: center; text-align: center; background: linear-gradient(160deg,#e5f5ec,#bfe5cf); border-radius: 18px; page-break-after: always; }
.cover h1 { font-size: 34pt; margin: 0; color: #12503a; } .cover p { color: #2f5f48; font-size: 14pt; }
.chapter { page-break-before: always; } .chapter:first-of-type { page-break-before: auto; }
.kicker { color: #1b6b45; font-weight: 700; text-transform: uppercase; letter-spacing: .08em; font-size: 9pt; }
h1 { font-size: 20pt; margin: 2pt 0 8pt; color: #12503a; } h2 { font-size: 14pt; margin: 16pt 0 6pt; color: #12503a; border-bottom: 2px solid #bfe5cf; padding-bottom: 2pt; page-break-after: avoid; }
.goals { background: #eef8f2; border-radius: 10px; padding: 8pt 12pt; } .goals ul { margin: 4pt 0 0; padding-left: 16pt; }
.ar { font-family: "Amiri","Noto Naskh Arabic","Traditional Arabic",serif; font-size: 18pt; }
.arab { text-align: center; background: #f4f7f5; border: 1.5px solid #d3e3da; border-radius: 12px; padding: 8pt; margin: 8pt 0; page-break-inside: avoid; } .arab .ar { font-size: 22pt; line-height: 1.8; } .lt { font-style: italic; color: #5b6f65; }
.box { border-radius: 10px; padding: 7pt 10pt; margin: 8pt 0; font-size: 10.5pt; border: 1.5px solid; page-break-inside: avoid; }
.box.tip { background: #e9f7ef; border-color: #7cc79b; } .box.warn { background: #fff4de; border-color: #e6b655; } .box.key { background: #e8f1fb; border-color: #8fb4e0; }
table { border-collapse: collapse; width: 100%; margin: 8pt 0; font-size: 10pt; page-break-inside: avoid; } th, td { border: 1px solid #cfdcd5; padding: 4pt 7pt; text-align: left; vertical-align: top; } th { background: #eaf4ee; }
figure { margin: 8pt 0; text-align: center; page-break-inside: avoid; } figure svg { width: 100%; height: auto; } figcaption { font-size: 9pt; color: #5b6f65; }
.quiz > li { margin-bottom: 8pt; page-break-inside: avoid; } .opts { list-style: none; padding-left: 10pt; margin: 2pt 0; } .key { color: #1b6b45; font-size: 9.5pt; margin: 2pt 0; }
</style></head><body>
<div class="cover"><div><div class="ar" style="font-size:40pt" dir="rtl" lang="ar">تَجْوِيد</div><h1>Modul Tahsin</h1><p>Tajwid Praktis — belajar membaca Al-Qur'an selangkah demi selangkah</p><p style="font-size:11pt">Pelajaranku</p></div></div>
${chapters}
</body></html>`;

mkdirSync(path.join(root, "public/modul"), { recursive: true });
const tmp = path.join(root, "scripts/.modul.html");
writeFileSync(tmp, html);
const out = path.join(root, "public/modul/tajwid-praktis.pdf");
execFileSync("google-chrome", ["--headless=new", "--no-sandbox", "--no-pdf-header-footer", `--print-to-pdf=${out}`, pathToFileURL(tmp).href], { stdio: "ignore" });
console.log("PDF:", out);
