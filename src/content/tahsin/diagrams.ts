// Diagram SVG buatan sendiri (skematis) untuk Modul Tahsin. Berupa string agar bisa dipakai
// oleh aplikasi (React) maupun skrip pembuat PDF.
const FONT = `font-family="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"`;
const AR = `font-family="'Amiri','Noto Naskh Arabic','Traditional Arabic',serif"`;

export const DIAGRAMS: Record<string, string> = {
  // Pembagian 17 makhraj ke lima daerah.
  "pembagian-makhraj": `<svg viewBox="0 0 700 470" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Pembagian 17 makhraj" ${FONT}>
  <rect width="700" height="470" rx="18" fill="#f3faf5"/>
  <text x="350" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#123d2b">5 Daerah · 17 Tempat Keluar Huruf</text>
  ${[
    ["Al-Jauf", "1 tempat", ["ا  و  ي"], "huruf mad", 56],
    ["Al-Halq", "3 tempat", ["ء ه  ·  ع ح  ·  غ خ"], "pangkal · tengah · ujung", 56],
    ["Al-Lisan", "10 tempat", ["ق  ·  ك  ·  ج ش ي  ·  ض  ·  ل", "ن  ·  ر  ·  ط د ت  ·  ص ز س  ·  ظ ذ ث"], "pangkal → ujung lidah", 92],
    ["Asy-Syafatain", "2 tempat", ["ف  ·  و ب م"], "dua bibir", 56],
    ["Al-Khaisyum", "1 tempat", ["ghunnah"], "pangkal hidung", 56],
  ].reduce((acc, [n, c, lines, note, h]: any) => {
    const y = acc.y;
    const body = `<g><rect x="30" y="${y}" width="200" height="${h}" rx="12" fill="#b6dfc8" stroke="#1b6b45" stroke-width="2"/>
    <text x="46" y="${y + h / 2 - 2}" font-size="17" font-weight="800" fill="#123d2b">${n}</text><text x="46" y="${y + h / 2 + 18}" font-size="13" fill="#2f5f48">${c}</text>
    <rect x="244" y="${y}" width="426" height="${h}" rx="12" fill="#fff" stroke="#9ccdb2" stroke-width="2"/>
    ${(lines as string[]).map((t, k) => `<text x="457" y="${y + (lines.length === 1 ? h / 2 - 4 : 30 + k * 30)}" text-anchor="middle" font-size="22" fill="#123d2b" ${AR}>${t}</text>`).join("")}
    <text x="457" y="${y + h - 10}" text-anchor="middle" font-size="12" fill="#5b7a6b">${note}</text></g>`;
    return { y: y + h + 12, html: acc.html + body };
  }, { y: 62, html: "" }).html}
  <text x="350" y="452" text-anchor="middle" font-size="13" fill="#5b7a6b">1 + 3 + 10 + 2 + 1 = 17 makhraj</text>
</svg>`,

  // Tingkatan kecepatan bacaan.
  "ritme-bacaan": `<svg viewBox="0 0 700 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Tingkatan kecepatan bacaan" ${FONT}>
  <rect width="700" height="250" rx="18" fill="#f3faf5"/>
  <defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#9ad8b0"/><stop offset="1" stop-color="#1b6b45"/></linearGradient></defs>
  <rect x="40" y="92" width="620" height="14" rx="7" fill="url(#g)"/>
  ${[["Tahqiq", "paling pelan", "untuk latihan"], ["Tartil", "tenang & jelas", "bacaan utama"], ["Tadwir", "sedang", "antara tartil & hadr"], ["Hadr", "cepat", "tetap sesuai hukum"]]
    .map(([n, a, b], i) => {
      const x = 90 + i * 173;
      return `<circle cx="${x}" cy="99" r="16" fill="#fff" stroke="#1b6b45" stroke-width="4"/><text x="${x}" y="64" text-anchor="middle" font-size="19" font-weight="800" fill="#123d2b">${n}</text>
      <text x="${x}" y="146" text-anchor="middle" font-size="14" fill="#123d2b">${a}</text><text x="${x}" y="166" text-anchor="middle" font-size="12" fill="#5b7a6b">${b}</text>`;
    }).join("")}
  <text x="40" y="214" font-size="13" fill="#5b7a6b">pelan →</text><text x="660" y="214" text-anchor="end" font-size="13" fill="#5b7a6b">← cepat</text>
</svg>`,
};

/* ---------- Generator diagram ---------- */
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Kartu-kartu informasi (nama, huruf Arab, keterangan). */
export function cardGrid(title: string, cards: [string, string, string][], cols = 2, tone = "#b6dfc8"): string {
  const W = 700, pad = 24, gap = 12, cw = (W - pad * 2 - gap * (cols - 1)) / cols, ch = 104;
  const rows = Math.ceil(cards.length / cols);
  const H = 64 + rows * (ch + gap) + 12;
  const body = cards.map(([name, ar, note], i) => {
    const x = pad + (i % cols) * (cw + gap), y = 58 + Math.floor(i / cols) * (ch + gap);
    return `<g><rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="14" fill="#fff" stroke="#1b6b45" stroke-width="2"/>
    <rect x="${x}" y="${y}" width="${cw}" height="30" rx="14" fill="${tone}"/><rect x="${x}" y="${y + 16}" width="${cw}" height="14" fill="${tone}"/>
    <text x="${x + 14}" y="${y + 21}" font-size="15" font-weight="800" fill="#123d2b">${esc(name)}</text>
    <text x="${x + cw / 2}" y="${y + 62}" text-anchor="middle" font-size="${ar.length > 16 ? 20 : 26}" fill="#123d2b" ${AR}>${esc(ar)}</text>
    <text x="${x + cw / 2}" y="${y + 90}" text-anchor="middle" font-size="12" fill="#4a6b5b">${esc(note)}</text></g>`;
  }).join("");
  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(title)}" ${FONT}><rect width="${W}" height="${H}" rx="18" fill="#f3faf5"/><text x="${W / 2}" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#123d2b">${esc(title)}</text>${body}</svg>`;
}

/** Batang panjang bacaan dalam jumlah harakat. */
export function ketukan(title: string, rows: [string, number, string][]): string {
  const W = 700, H = 70 + rows.length * 46;
  const body = rows.map(([name, n, note], i) => {
    const y = 58 + i * 46;
    return `<text x="24" y="${y + 20}" font-size="14" font-weight="700" fill="#123d2b">${esc(name)}</text>
    <rect x="250" y="${y + 4}" width="${n * 50}" height="22" rx="11" fill="#1b6b45"/><text x="${250 + n * 50 + 10}" y="${y + 21}" font-size="13" fill="#123d2b">${n} harakat · ${esc(note)}</text>`;
  }).join("");
  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(title)}" ${FONT}><rect width="${W}" height="${H}" rx="18" fill="#f3faf5"/><text x="${W / 2}" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#123d2b">${esc(title)}</text>${body}</svg>`;
}

// Perbandingan posisi lidah (skema): huruf tipis vs huruf tebal.
const mouth = (x: number, raised: boolean, label: string, sub: string, col: string) => `
  <g transform="translate(${x},60)">
    <path d="M20 150 C20 60 80 20 170 22 C230 24 262 56 270 96" fill="none" stroke="#9a6b55" stroke-width="4"/>
    <text x="120" y="12" text-anchor="middle" font-size="12" fill="#6b4a3a">langit-langit</text>
    <rect x="262" y="104" width="22" height="26" rx="5" fill="#fff" stroke="#9a6b55" stroke-width="2.5"/>
    <rect x="262" y="150" width="22" height="26" rx="5" fill="#fff" stroke="#9a6b55" stroke-width="2.5"/>
    <path d="${raised ? "M40 190 C60 170 90 110 150 92 C200 80 236 118 262 150 L262 176 C200 196 110 200 40 190 Z" : "M40 190 C70 176 110 168 160 164 C205 162 236 158 262 156 L262 178 C200 196 110 200 40 190 Z"}" fill="#e88a8a" stroke="#a84848" stroke-width="3"/>
    <path d="M${raised ? "110 96 L110 128" : "110 176 L110 188"}" stroke="${col}" stroke-width="3" marker-end="url(#a)"/>
    <text x="150" y="232" text-anchor="middle" font-size="16" font-weight="800" fill="${col}">${label}</text>
    <text x="150" y="252" text-anchor="middle" font-size="12" fill="#4a6b5b">${sub}</text>
  </g>`;
DIAGRAMS["tebal-tipis"] = `<svg viewBox="0 0 700 350" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Posisi lidah huruf tipis dan tebal" ${FONT}>
  <defs><marker id="a" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="#555"/></marker></defs>
  <rect width="700" height="350" rx="18" fill="#f3faf5"/>
  <text x="350" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#123d2b">Pangkal lidah: rata (tipis) vs naik (tebal)</text>
  ${mouth(30, false, "Tipis (istifal)", "pangkal lidah rata, contoh: س", "#1b6b45")}
  ${mouth(370, true, "Tebal (isti'la)", "pangkal lidah naik, contoh: ص", "#a02828")}
  <text x="350" y="340" text-anchor="middle" font-size="12" fill="#5b7a6b">Skema sederhana untuk memahami konsep, bukan gambar anatomi</text>
</svg>`;
DIAGRAMS["huruf-tebal"] = cardGrid("Huruf Isti'la (Selalu Tebal)", [
  ["Isti'la + Ithbaq", "ص ض ط ظ", "lidah naik dan menempel"],
  ["Isti'la saja", "خ غ ق", "lidah naik, tidak menempel"],
], 2, "#f4c9c3");
DIAGRAMS["nun-sukun"] = cardGrid("Hukum Nun Sukun dan Tanwin", [
  ["1. Izhar Halqi", "ء ه ع ح غ خ", "jelas, tanpa dengung"],
  ["2. Idgham Bighunnah", "ي ن م و", "melebur + dengung"],
  ["3. Idgham Bilaghunnah", "ل ر", "melebur tanpa dengung"],
  ["4. Iqlab", "ب", "nun → mim, dengung"],
  ["5. Ikhfa Haqiqi", "ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك", "samar + dengung (15 huruf)"],
], 2);
DIAGRAMS["mim-sukun"] = cardGrid("Hukum Mim Sukun", [
  ["1. Ikhfa Syafawi", "ب", "samar dengan dengung, bibir bertemu ringan"],
  ["2. Idgham Mimi", "م", "mim bertemu mim, dengung"],
  ["3. Izhar Syafawi", "selain ب dan م", "jelas, tanpa dengung (26 huruf)"],
], 1);
DIAGRAMS["idgham"] = cardGrid("Jenis Idgham Menurut Makhraj dan Sifat", [
  ["Mutamatsilain", "مْ‑م · بْ‑ب", "makhraj dan sifat sama"],
  ["Mutajanisain", "ت‑د · ث‑ذ · ب‑م", "makhraj sama, sifat beda"],
  ["Mutaqaribain", "ل‑ر · ق‑ك", "makhraj / sifat berdekatan"],
], 1, "#cfe0f5");
DIAGRAMS["panjang-mad"] = ketukan("Panjang Bacaan Mad (1 harakat ≈ 1 ketukan)", [
  ["Mad Ashliy / Thabi'i", 2, "dasar"],
  ["Mad Badal", 2, "hamzah mendahului mad"],
  ["Mad Jaiz Munfashil", 4, "boleh 2, 4, atau 5"],
  ["Mad Wajib Muttashil", 4, "wajib 4 atau 5"],
  ["Mad 'Aridh lis Sukun", 4, "boleh 2, 4, atau 6"],
  ["Mad Lazim", 6, "wajib 6"],
]);
DIAGRAMS["hukum-ra"] = cardGrid("Hukum Bacaan Ra (ر)", [
  ["Tafkhim (tebal)", "رَ  رُ  أَرْ", "berfathah, berdhammah, sukun setelah fathah/dhammah"],
  ["Tarqiq (tipis)", "رِ  فِرْ  خَبِيرْ", "berkasrah, sukun setelah kasrah asli"],
  ["Boleh keduanya", "فِرْقٍ", "kasus khusus (lihat penjelasan)"],
], 1, "#f4e1b0");
