// Kosakata Bahasa Indonesia untuk Flashcard, Susun Kata, dan soal otomatis.
// Urutan tiap daftar dari yang mudah ke sulit. Soal dan contoh ditulis sendiri.
import type { Diff, Q } from "./subjects";

export type Card = { t: string; f: string; b: string; x?: string[]; d: Diff };
type Row = [string, string] | [string, string, string[]];

const SINONIM: Row[] = [
  ["pandai", "pintar"], ["cantik", "elok"], ["rajin", "giat"], ["takut", "gentar"], ["marah", "murka"], ["senang", "gembira"], ["sedih", "pilu"], ["miskin", "papa"],
  ["cepat", "lekas"], ["lambat", "pelan"], ["teliti", "cermat"], ["kuat", "kokoh"], ["bohong", "dusta"], ["pergi", "berangkat"], ["datang", "tiba"], ["melihat", "memandang"],
  ["makan", "santap"], ["mati", "wafat"], ["ayah", "bapak"], ["ibu", "bunda"], ["alasan", "sebab"], ["tujuan", "maksud"], ["hebat", "dahsyat"], ["pahlawan", "pejuang"],
  ["guru", "pengajar"], ["murid", "siswa"], ["sombong", "angkuh"], ["kikir", "pelit"], ["sabar", "tabah"], ["malu", "segan"], ["tenang", "hening"], ["bising", "gaduh"],
  ["petang", "sore"], ["bulan", "candra"], ["matahari", "surya"], ["air", "tirta"], ["api", "geni"], ["mata", "netra"], ["wajah", "paras"], ["bunga", "kembang"],
  ["kapal", "bahtera"], ["laut", "samudra"], ["hutan", "rimba"],
];
const ANTONIM: Row[] = [
  ["tinggi", "rendah"], ["besar", "kecil"], ["panjang", "pendek"], ["terang", "gelap"], ["panas", "dingin"], ["jauh", "dekat"], ["baru", "lama"], ["mudah", "sulit"],
  ["rajin", "malas"], ["kaya", "miskin"], ["senang", "sedih"], ["cepat", "lambat"], ["kuat", "lemah"], ["berani", "takut"], ["jujur", "bohong"], ["naik", "turun"],
  ["maju", "mundur"], ["masuk", "keluar"], ["buka", "tutup"], ["awal", "akhir"], ["hidup", "mati"], ["siang", "malam"], ["benar", "salah"], ["ramai", "sepi"],
  ["basah", "kering"], ["gemuk", "kurus"], ["tebal", "tipis"], ["dalam", "dangkal"], ["luas", "sempit"], ["bersih", "kotor"], ["murah", "mahal"], ["sedikit", "banyak"],
  ["menang", "kalah"], ["ingat", "lupa"], ["pandai", "bodoh"], ["dermawan", "kikir"], ["hemat", "boros"], ["abstrak", "konkret"], ["mayoritas", "minoritas"], ["eksplisit", "implisit"],
  ["objektif", "subjektif"], ["deduktif", "induktif"], ["optimis", "pesimis"], ["asli", "palsu"], ["kuno", "modern"], ["luhur", "hina"],
];
const SERAPAN: Row[] = [
  ["analysis", "analisis", ["analisa", "analis", "analisys"]], ["apotheek", "apotek", ["apotik", "apoteck", "apothek"]], ["risk", "risiko", ["resiko", "risigo", "rissiko"]],
  ["practice", "praktik", ["praktek", "praktic", "praktis"]], ["system", "sistem", ["sistim", "sistym", "sisteem"]], ["quality", "kualitas", ["kwalitas", "kualita", "qualitas"]],
  ["objective", "objektif", ["obyektif", "objectif", "obyektiv"]], ["technique", "teknik", ["tehnik", "tekhnik", "tehknik"]], ["effective", "efektif", ["efektip", "effektif", "efektiv"]],
  ["activity", "aktivitas", ["aktifitas", "aktivita", "activitas"]], ["organization", "organisasi", ["orginasasi", "organisai", "organizasi"]], ["television", "televisi", ["televise", "telivisi", "televisie"]],
  ["university", "universitas", ["universita", "univesitas", "unyversitas"]], ["atmosphere", "atmosfer", ["atmosfir", "atmosfeer", "atmospher"]], ["category", "kategori", ["katagori", "kategory", "kategorie"]],
  ["standard", "standar", ["standart", "setandar", "standard"]], ["method", "metode", ["metoda", "metodhe", "methode"]], ["jadwal (Arab)", "jadwal", ["jadual", "jadwall", "jadwil"]],
  ["izin (Arab)", "izin", ["ijin", "ijzin", "izzin"]], ["nasihat (Arab)", "nasihat", ["nasehat", "nasiat", "nasyihat"]], ["kwitantie", "kuitansi", ["kwitansi", "kuwitansi", "kuitansie"]],
  ["frequency", "frekuensi", ["frekwensi", "frekuwensi", "frekuensy"]], ["extreme", "ekstrem", ["ekstrim", "extrem", "ekstrime"]], ["definition", "definisi", ["difinisi", "devinisi", "definisie"]],
];
const ISTILAH: Row[] = [
  ["Sinonim", "Persamaan makna kata"], ["Antonim", "Lawan makna kata"], ["Homonim", "Kata yang ejaan dan lafalnya sama tetapi maknanya berbeda"], ["Homofon", "Kata yang lafalnya sama tetapi ejaan dan maknanya berbeda"],
  ["Homograf", "Kata yang ejaannya sama tetapi lafal dan maknanya berbeda"], ["Polisemi", "Kata yang memiliki banyak makna yang masih berkaitan"], ["Denotasi", "Makna sebenarnya (makna lugas)"],
  ["Konotasi", "Makna tambahan atau kiasan yang menimbulkan nilai rasa"], ["Idiom", "Gabungan kata yang maknanya tidak dapat diterka dari makna tiap katanya"], ["Akronim", "Singkatan yang dapat dibaca sebagai kata"],
  ["Prefiks", "Imbuhan di awal kata (awalan)"], ["Sufiks", "Imbuhan di akhir kata (akhiran)"], ["Infiks", "Imbuhan di tengah kata (sisipan)"], ["Konfiks", "Gabungan awalan dan akhiran yang bekerja bersama"],
  ["Reduplikasi", "Pengulangan kata"], ["Diksi", "Pilihan kata"], ["Rima", "Persamaan bunyi dalam puisi"], ["Larik", "Satu baris dalam puisi"], ["Bait", "Kumpulan larik dalam puisi"],
  ["Tema", "Gagasan pokok sebuah karya"], ["Amanat", "Pesan yang ingin disampaikan pengarang"], ["Alur", "Rangkaian peristiwa dalam cerita"], ["Latar", "Tempat, waktu, dan suasana dalam cerita"],
  ["Protagonis", "Tokoh utama yang membawa kebaikan"], ["Antagonis", "Tokoh yang menjadi lawan tokoh utama"], ["Klimaks", "Puncak konflik dalam cerita"], ["Fakta", "Hal yang benar-benar terjadi dan dapat dibuktikan"],
  ["Opini", "Pendapat pribadi yang belum tentu dapat dibuktikan"], ["Resensi", "Ulasan dan penilaian terhadap suatu karya"], ["Slogan", "Kalimat singkat, menarik, dan mudah diingat untuk menyampaikan pesan"],
  ["Persuasif", "Bersifat membujuk atau mengajak"], ["Imperatif", "Kalimat yang berisi perintah"], ["Deklamasi", "Pembacaan puisi dengan lafal dan ekspresi yang tepat"], ["Pidato", "Penyampaian gagasan secara lisan di depan khalayak"],
  ["Puisi diafan", "Puisi dengan kata-kata lugas yang mudah dipahami"], ["Puisi prismatis", "Puisi dengan kata-kata penuh kiasan yang dapat ditafsirkan banyak arti"], ["Hoaks", "Berita bohong yang menyesatkan"],
  ["Kohesi", "Keterkaitan bentuk antarkalimat dalam teks"], ["Koherensi", "Keterpaduan makna antarkalimat dalam teks"],
];
const MAJAS: Row[] = [
  ["Larinya secepat kilat.", "Simile"], ["Perpustakaan adalah jendela dunia.", "Metafora"], ["Angin berbisik di telingaku.", "Personifikasi"], ["Tangisnya membanjiri seluruh rumah.", "Hiperbola"],
  ["Rajin sekali kamu, jam sepuluh baru bangun!", "Ironi"], ["Kakek telah tiada.", "Eufemisme"], ["Silakan mampir ke gubuk kami yang sederhana.", "Litotes"], ["Setiap kepala wajib membayar iuran.", "Sinekdoke pars pro toto"],
  ["Indonesia menjuarai Piala Thomas.", "Sinekdoke totem pro parte"], ["Aku cinta kamu, aku sayang kamu, aku rindu kamu.", "Repetisi"], ["Aku merasa sepi di tengah keramaian kota.", "Paradoks"], ["Siapa yang tidak ingin sukses?", "Retoris"],
  ["Pohon kelapa melambai-lambai di tepi pantai.", "Personifikasi"], ["Wajahnya secerah bulan purnama.", "Simile"], ["Ia membaca Chairil Anwar semalam suntuk.", "Metonimia"], ["Panas matahari membakar kulitku.", "Hiperbola"],
  ["Naik ke atas dan turun ke bawah.", "Pleonasme"], ["Ibu adalah matahari dalam keluarga kami.", "Metafora"], ["Tua muda, kaya miskin berkumpul di lapangan.", "Antitesis"],
];
const PERIBAHASA: Row[] = [
  ["Tong kosong nyaring bunyinya", "Orang yang kurang ilmu biasanya banyak bicara"], ["Ada udang di balik batu", "Ada maksud tersembunyi di balik suatu perbuatan"], ["Sedia payung sebelum hujan", "Bersiap sebelum sesuatu terjadi"],
  ["Berat sama dipikul, ringan sama dijinjing", "Bekerja sama dalam suka dan duka"], ["Malu bertanya sesat di jalan", "Orang yang enggan bertanya akan rugi atau salah arah"], ["Nasi sudah menjadi bubur", "Sesuatu yang sudah terjadi tidak dapat diubah lagi"],
  ["Buah jatuh tidak jauh dari pohonnya", "Sifat anak biasanya mirip orang tuanya"], ["Bagai air di daun talas", "Tidak teguh pendirian"], ["Besar pasak daripada tiang", "Pengeluaran lebih besar daripada pendapatan"],
  ["Rajin pangkal pandai, hemat pangkal kaya", "Rajin belajar membuat pandai dan hemat membuat kaya"], ["Seperti pagar makan tanaman", "Orang yang dipercaya menjaga malah merugikan"], ["Air tenang menghanyutkan", "Orang yang tampak tenang bisa jadi berilmu atau berbahaya"],
  ["Di mana bumi dipijak, di situ langit dijunjung", "Menghormati adat tempat kita tinggal"], ["Sepandai-pandai tupai melompat, akhirnya jatuh juga", "Sehebat apa pun orang, pasti pernah berbuat salah"], ["Tak ada gading yang tak retak", "Tidak ada manusia yang sempurna"],
  ["Bagai kacang lupa akan kulitnya", "Orang yang lupa asal-usul dan jasa orang lain"], ["Air beriak tanda tak dalam", "Orang yang banyak bicara biasanya sedikit ilmunya"], ["Sambil menyelam minum air", "Mengerjakan dua hal sekaligus dalam satu kesempatan"],
  ["Lempar batu sembunyi tangan", "Berbuat jahat lalu berpura-pura tidak tahu"], ["Maksud hati memeluk gunung, apa daya tangan tak sampai", "Keinginan yang tidak tercapai karena tidak mampu"], ["Seperti katak dalam tempurung", "Pengetahuan dan pandangannya sempit"],
  ["Sekali lancung ke ujian, seumur hidup orang tak percaya", "Sekali berbohong, seterusnya orang sulit percaya"], ["Anjing menggonggong kafilah berlalu", "Kritikan tidak menghalangi orang yang tetap melangkah"], ["Duduk sama rendah, berdiri sama tinggi", "Kedudukannya setara"],
  ["Habis manis sepah dibuang", "Setelah dimanfaatkan lalu ditinggalkan"], ["Lain ladang lain belalang", "Setiap tempat memiliki adat yang berbeda"], ["Bersakit-sakit dahulu, bersenang-senang kemudian", "Berusaha keras dulu, menikmati hasilnya kemudian"],
  ["Gajah di pelupuk mata tak tampak, kuman di seberang lautan tampak", "Kesalahan sendiri tidak terlihat, kesalahan orang lain terlihat"], ["Sekali merengkuh dayung, dua tiga pulau terlampaui", "Sekali bekerja, beberapa tujuan tercapai"],
];

export const VOCAB_TOPICS = [
  { id: "sinonim", label: "Sinonim", q: (f: string) => `Sinonim kata "${f}" ialah ...` },
  { id: "antonim", label: "Antonim", q: (f: string) => `Antonim kata "${f}" ialah ...` },
  { id: "serapan", label: "Kata serapan baku", q: (f: string) => `Bentuk baku serapan dari "${f}" ialah ...` },
  { id: "istilah", label: "Istilah kebahasaan & sastra", q: (f: string) => `Yang dimaksud dengan "${f}" ialah ...` },
  { id: "majas", label: "Majas", q: (f: string) => `"${f}" termasuk majas ...` },
  { id: "peribahasa", label: "Peribahasa", q: (f: string) => `Makna peribahasa "${f}" ialah ...` },
] as const;

const decks: Record<string, Row[]> = { sinonim: SINONIM, antonim: ANTONIM, serapan: SERAPAN, istilah: ISTILAH, majas: MAJAS, peribahasa: PERIBAHASA };

export const CARDS: Card[] = Object.entries(decks).flatMap(([t, rows]) =>
  rows.map((r, i) => ({ t, f: r[0], b: r[1], x: r[2], d: (i < rows.length / 3 ? 1 : i < (rows.length * 2) / 3 ? 2 : 3) as Diff })),
);

const sample = <T,>(a: T[], n: number): T[] => [...a].sort(() => Math.random() - 0.5).slice(0, n);

/** Soal pilihan ganda dari semua kartu. Pilihan pengecoh diambil dari kartu sejenis. */
export function vocabQuestions(): Q[] {
  return VOCAB_TOPICS.flatMap((vt) => {
    const deck = CARDS.filter((c) => c.t === vt.id);
    return deck.map((c) => {
      const wrong = c.x ?? sample(Array.from(new Set(deck.filter((o) => o.b !== c.b && o.b !== c.f).map((o) => o.b))), 3);
      return { q: vt.q(c.f), o: [c.b, ...wrong], a: 0, t: vt.id, d: c.d };
    });
  });
}

/** Kata tunggal (4–8 huruf) untuk Susun Kata. */
export function vocabWords(): { word: string; hint: string; t: string }[] {
  const out: { word: string; hint: string; t: string }[] = [];
  for (const c of CARDS) {
    if (c.t !== "sinonim" && c.t !== "antonim" && c.t !== "serapan") continue;
    if (!/^[a-z]{4,8}$/.test(c.b)) continue;
    const hint = c.t === "sinonim" ? `Sinonim "${c.f}"` : c.t === "antonim" ? `Antonim "${c.f}"` : `Bentuk baku dari "${c.f}"`;
    out.push({ word: c.b.toUpperCase(), hint, t: c.t });
  }
  return out;
}
