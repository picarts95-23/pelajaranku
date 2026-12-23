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
