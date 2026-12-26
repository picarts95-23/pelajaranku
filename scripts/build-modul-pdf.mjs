// Membuat public/modul/tajwid-praktis.pdf dari konten yang sama dengan aplikasi.
// Jalankan: node --experimental-strip-types scripts/build-modul-pdf.mjs  (butuh Google Chrome)
import { writeFileSync, mkdirSync, existsSync, rmSync, readdirSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
// Salin berkas konten ke folder sementara dengan impor ber-ekstensi .ts agar bisa dimuat Node langsung.
const tmpDir = path.join(root, "scripts/.tahsin-tmp");
rmSync(tmpDir, { recursive: true, force: true });
mkdirSync(tmpDir, { recursive: true });
const srcDir = path.join(root, "src/content/tahsin");
for (const f of readdirSync(srcDir).filter((x) => x.endsWith(".ts"))) {
  const code = readFileSync(path.join(srcDir, f), "utf8").replace(/from "(\.\/[^"]+)"/g, (m, p1) => `from "${p1.endsWith(".ts") ? p1 : p1 + ".ts"}"`).replace(/import\("(\.\/[^"]+)"\)/g, (m, p1) => `import("${p1}.ts")`);
  writeFileSync(path.join(tmpDir, f), code);
}
const load = (f) => import(pathToFileURL(path.join(tmpDir, f)).href);
const { CHAPTERS } = await load("index.ts");
const { DIAGRAMS } = await load("diagrams.ts");
const { LATIHAN, JENIS_LABEL } = await load("latihan.ts");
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
    case "contoh": return `<table class="contoh">${b.title ? `<caption>${esc(b.title)}</caption>` : ""}<tbody>${b.rows.map(([a, k]) => `<tr><td class="ca"><span class="ar" dir="rtl" lang="ar">${esc(a)}</span></td><td class="ck">${esc(k)}</td></tr>`).join("")}</tbody></table>`;
    default: return "";
  }
};

const LABEL = (c) => (c.no.length > 4 ? c.title : `Pelajaran ${c.no}`);
const FULL = (c) => (c.no.length > 4 ? c.title : `Pelajaran ${c.no}: ${c.title}`);
const L = "abcdefgh";
// urutan acak tetap untuk kolom kanan soal menjodohkan (sama dengan aplikasi)
const permJodoh = (n) => [...Array(n).keys()].sort((a, b) => ((a * 5 + 2) % 7) - ((b * 5 + 2) % 7));

const chapters = CHAPTERS.map((c) => `
<section class="chapter" id="bab-${c.id}">
  <div class="kicker">${esc(LABEL(c))}</div><h1>${esc(c.no.length > 4 ? "" : c.title) || esc(c.title)}</h1>
  <div class="goals"><b>Tujuan belajar</b><ul>${c.goals.map((g) => `<li>${esc(g)}</li>`).join("")}</ul></div>
  ${c.sections.map((s) => `<h2>${esc(s.title)}</h2>${s.blocks.map(block).join("")}`).join("")}
</section>`).join("");

const soalHtml = (s, n) => {
  const q = `<p class="q"><b>${n}.</b> ${esc(s.q)}</p>`;
  if (s.k === "pg") return `<li>${q}<div class="opts">${s.o.map((o, i) => `<div>${L[i]}. ${esc(o)}</div>`).join("")}</div></li>`;
  if (s.k === "bs") return `<li>${q}<div class="opts">( &nbsp; ) Benar &nbsp;&nbsp; ( &nbsp; ) Salah</div></li>`;
  if (s.k === "isian") return `<li>${q}<div class="line"></div></li>`;
  if (s.k === "jodoh") {
    const perm = permJodoh(s.r.length);
    return `<li>${q}<table class="jd"><tr><td>${s.l.map((l, i) => `<div>${i + 1}. ${esc(l)}</div>`).join("")}</td><td>${perm.map((j, k) => `<div>${L[k]}. ${esc(s.r[j])}</div>`).join("")}</td></tr></table></li>`;
  }
  return `<li>${q}<div class="line"></div><div class="line"></div></li>`;
};
const kunciHtml = (s, n) => {
  if (s.k === "pg") return `${n}. ${L[s.a]}`;
  if (s.k === "bs") return `${n}. ${s.a ? "Benar" : "Salah"}${s.w ? ` (${esc(s.w)})` : ""}`;
  if (s.k === "isian") return `${n}. ${esc(s.a[0])}`;
  if (s.k === "jodoh") {
    const perm = permJodoh(s.r.length);
    // tiap pasangan kiri i cocok dengan teks kanan s.r[i]; cari huruf pertama dengan teks itu
    return `${n}. ${s.l.map((_, i) => `${i + 1}-${L[perm.findIndex((j) => s.r[j] === s.r[i])]}`).join(", ")}`;
  }
  return `${n}. ${esc(s.a)}`;
};
const latihan = CHAPTERS.map((c) => {
  const soal = LATIHAN[c.id] ?? [];
  let lastK = "";
  const items = soal.map((s, i) => {
    const hd = s.k !== lastK ? `</ol><h3>${esc(JENIS_LABEL[s.k])}</h3><ol start="${i + 1}" class="soal">` : "";
    lastK = s.k;
    return hd + soalHtml(s, i + 1);
  }).join("");
  return `<section class="chapter latihan" id="lat-${c.id}"><div class="kicker">Latihan</div><h1>${esc(FULL(c))}</h1><p class="muted">${soal.length} soal. Kunci jawaban ada di bagian akhir modul.</p>${items.replace("</ol>", "")}</ol></section>`;
}).join("");
const kunci = CHAPTERS.map((c) => {
  const soal = LATIHAN[c.id] ?? [];
  return `<div class="kunci"><h3>${esc(LABEL(c))}</h3><div class="kcols">${soal.map((s, i) => `<div>${kunciHtml(s, i + 1)}</div>`).join("")}</div></div>`;
}).join("");

const tocEntries = [
  ...CHAPTERS.map((c) => ({ lvl: 1, text: FULL(c), key: c.title, sections: c.sections.map((s) => s.title) })),
];

const buildHtml = (pages) => {
  const pg = (k) => pages[k] ?? "00";
  const toc = `<section class="chapter toc"><h1>Daftar Isi</h1>
  <div class="part">Bagian 1 · Materi</div>
  ${CHAPTERS.map((c) => `<div class="t1"><span>${esc(FULL(c))}</span><i>${pg("b:" + c.id)}</i></div>${c.sections.map((s) => `<div class="t2"><span>${esc(s.title)}</span><i>${pg("s:" + c.id + ":" + s.title)}</i></div>`).join("")}`).join("")}
  <div class="part">Bagian 2 · Latihan</div>
  ${CHAPTERS.map((c) => `<div class="t1"><span>Latihan ${esc(c.no.length > 4 ? c.title : "Pelajaran " + c.no)} (${(LATIHAN[c.id] ?? []).length} soal)</span><i>${pg("l:" + c.id)}</i></div>`).join("")}
  <div class="part">Bagian 3 · Kunci Jawaban</div>
  <div class="t1"><span>Kunci jawaban seluruh pelajaran</span><i>${pg("kunci")}</i></div></section>`;
  return `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Modul Tahsin — Tajwid Praktis</title>
<style>
@page { size: A4; margin: 16mm 14mm 18mm; @bottom-center { content: counter(page); font-size: 9pt; color: #5b6f65; } }
@page :first { margin: 16mm 14mm; @bottom-center { content: ""; } }
body { font-family: system-ui, "Segoe UI", Roboto, sans-serif; color: #1c2b24; font-size: 11pt; line-height: 1.55; }
.cover { height: 250mm; display: grid; place-content: center; text-align: center; background: linear-gradient(160deg,#e5f5ec,#bfe5cf); border-radius: 18px; page-break-after: always; }
.cover h1 { font-size: 34pt; margin: 0; color: #12503a; } .cover p { color: #2f5f48; font-size: 14pt; }
.chapter { page-break-before: always; }
.kicker { color: #1b6b45; font-weight: 700; text-transform: uppercase; letter-spacing: .08em; font-size: 9pt; }
h1 { font-size: 20pt; margin: 2pt 0 8pt; color: #12503a; } h2 { font-size: 14pt; margin: 16pt 0 6pt; color: #12503a; border-bottom: 2px solid #bfe5cf; padding-bottom: 2pt; page-break-after: avoid; } h3 { font-size: 12pt; color: #12503a; margin: 12pt 0 4pt; page-break-after: avoid; }
.muted { color: #5b6f65; font-size: 10pt; }
.goals { background: #eef8f2; border-radius: 10px; padding: 8pt 12pt; } .goals ul { margin: 4pt 0 0; padding-left: 16pt; }
.ar { font-family: "Amiri","Noto Naskh Arabic","Traditional Arabic",serif; font-size: 18pt; }
.arab { text-align: center; background: #f4f7f5; border: 1.5px solid #d3e3da; border-radius: 12px; padding: 8pt; margin: 8pt 0; page-break-inside: avoid; } .arab .ar { font-size: 22pt; line-height: 1.8; } .lt { font-style: italic; color: #5b6f65; }
.box { border-radius: 10px; padding: 7pt 10pt; margin: 8pt 0; font-size: 10.5pt; border: 1.5px solid; page-break-inside: avoid; }
.box.tip { background: #e9f7ef; border-color: #7cc79b; } .box.warn { background: #fff4de; border-color: #e6b655; } .box.key { background: #e8f1fb; border-color: #8fb4e0; }
table { border-collapse: collapse; width: 100%; margin: 8pt 0; font-size: 10pt; page-break-inside: avoid; } th, td { border: 1px solid #cfdcd5; padding: 4pt 7pt; text-align: left; vertical-align: top; } th { background: #eaf4ee; }
table.contoh caption { text-align: left; font-weight: 700; padding: 4pt 7pt; background: #eaf4ee; border: 1px solid #cfdcd5; border-bottom: 0; font-size: 10.5pt; }
table.contoh td.ca { width: 55%; text-align: right; } table.contoh td.ca .ar { font-size: 17pt; line-height: 1.7; } table.contoh td.ck { color: #3f5a4d; font-size: 9.5pt; vertical-align: middle; }
figure { margin: 8pt 0; text-align: center; page-break-inside: avoid; } figure svg { width: 100%; height: auto; } figcaption { font-size: 9pt; color: #5b6f65; }
.toc .part { margin: 14pt 0 4pt; font-weight: 700; color: #1b6b45; text-transform: uppercase; letter-spacing: .06em; font-size: 9.5pt; }
.toc .t1, .toc .t2 { display: flex; gap: 6pt; align-items: baseline; } .toc .t1 { font-weight: 700; margin-top: 5pt; } .toc .t2 { padding-left: 14pt; font-size: 9.5pt; color: #3f5a4d; }
.toc .t1 span, .toc .t2 span { flex: 1; border-bottom: 1px dotted #b6c9be; } .toc i { font-style: normal; min-width: 18pt; text-align: right; }
.divider { page-break-before: always; height: 230mm; display: grid; place-content: center; text-align: center; } .divider h1 { font-size: 30pt; }
ol.soal { padding-left: 0; list-style: none; margin: 0; } ol.soal > li { margin-bottom: 8pt; page-break-inside: avoid; } p.q { margin: 0 0 2pt; } .opts { padding-left: 14pt; font-size: 10.5pt; } .opts div { margin: 1pt 0; }
.line { border-bottom: 1px solid #9fb3a8; height: 15pt; margin-left: 14pt; } table.jd { margin: 2pt 0 2pt 14pt; width: 96%; font-size: 10.5pt; } table.jd td { border: 0; width: 50%; padding: 1pt 4pt; } table.jd .ar { font-size: 15pt; }
.kunci { margin-bottom: 8pt; page-break-inside: avoid; } .kcols { columns: 2; column-gap: 14pt; font-size: 9.5pt; } .kcols div { break-inside: avoid; margin-bottom: 2pt; }
</style></head><body>
<div class="cover"><div><div class="ar" style="font-size:40pt" dir="rtl" lang="ar">تَجْوِيد</div><h1>Modul Tahsin</h1><p>Tajwid Praktis — belajar membaca Al-Qur'an selangkah demi selangkah</p><p style="font-size:11pt">Pelajaranku</p></div></div>
${toc}
${chapters}
<section class="divider" id="bag-latihan"><div><div class="kicker">Bagian 2</div><h1>Latihan</h1><p class="muted">30 soal tiap pelajaran dengan bentuk soal beragam.<br>Kunci jawaban ada di halaman terakhir.</p></div></section>
${latihan}
<section class="chapter" id="kunci"><div class="kicker">Bagian 3</div><h1>Kunci Jawaban</h1><p class="muted">Soal uraian/praktik: jawaban berikut adalah contoh pegangan penilaian guru.</p>${kunci}</section>
</body></html>`;
};

const tmp = path.join(root, "scripts/.modul.html");
const out = path.join(root, "public/modul/tajwid-praktis.pdf");
mkdirSync(path.join(root, "public/modul"), { recursive: true });
const render = (html) => {
  writeFileSync(tmp, html);
  execFileSync("google-chrome", ["--headless=new", "--no-sandbox", "--no-pdf-header-footer", `--print-to-pdf=${out}`, pathToFileURL(tmp).href], { stdio: "ignore" });
};
const pageTexts = () => execFileSync("pdftotext", ["-layout", out, "-"], { encoding: "utf8", maxBuffer: 1 << 26 }).split("\f");

// Putaran 1: nomor halaman sementara; putaran 2: nomor halaman nyata dicari dari teks PDF.
render(buildHtml({}));
const texts = pageTexts();
const tocPages = texts.findIndex((t, i) => i > 0 && /Bagian 2 · Latihan/.test(t)) ;
const firstBody = texts.findIndex((t, i) => i > 0 && !/Daftar Isi/.test(t) && !/Bagian 1 · Materi|Bagian 3 · Kunci/.test(t) && i > (tocPages >= 0 ? tocPages : 1));
const find = (needle, from = 0) => { const i = texts.findIndex((t, k) => k >= from && t.includes(needle)); return i < 0 ? "" : String(i + 1); };
const pages = {};
let cursor = firstBody > 0 ? firstBody : 2;
for (const c of CHAPTERS) {
  const b = texts.findIndex((t, k) => k >= cursor && t.includes(LABEL(c).toUpperCase()) && t.includes("TUJUAN BELAJAR".toLowerCase()) || (k >= cursor && t.includes(LABEL(c).toUpperCase()) && t.includes("Tujuan belajar")));
  pages["b:" + c.id] = b < 0 ? "" : String(b + 1);
  if (b >= 0) cursor = b;
  let sc = Math.max(b, cursor);
  for (const s of c.sections) { const pg = texts.findIndex((t, k) => k >= sc && t.includes(s.title)); pages["s:" + c.id + ":" + s.title] = pg < 0 ? "" : String(pg + 1); if (pg >= 0) sc = pg; }
  cursor = sc;
}
const bagLat = texts.findIndex((t, k) => k >= cursor && /Latihan/.test(t) && /30 soal tiap pelajaran/.test(t));
let lc = bagLat >= 0 ? bagLat : cursor;
for (const c of CHAPTERS) {
  const pg = texts.findIndex((t, k) => k >= lc && t.toUpperCase().includes("LATIHAN") && t.includes(c.no.length > 4 ? c.title.slice(0, 14) : LABEL(c) + ":"));
  pages["l:" + c.id] = pg < 0 ? "" : String(pg + 1);
  if (pg >= 0) lc = pg;
}
pages.kunci = find("Kunci Jawaban", lc);
render(buildHtml(pages));
rmSync(tmpDir, { recursive: true, force: true });
console.log("PDF:", out, "halaman:", pageTexts().length - 1);
