// Bahan permainan Tajwid yang disusun dari modul "Tajwid Praktis" (metode Imam Syafi'i): kartu, pasangan, pilah, dan kata.
// Materi (t) = id pelajaran modul: p1 Isti'adzah, p2 Makhraj, p3 Sifat huruf, p4 Nun sukun & tanwin, p5 Mim sukun, p6 Idgham, p7 Mad, p8 Ra.
import type { Pair, Sortable, Scramble } from "./bank";
import type { Card } from "./vocab";

type Diff = 1 | 2 | 3;
const K = (t: string, d: Diff, f: string, b: string): Card => ({ t, f, b, d });

export const MODUL_CARDS: Card[] = [
  K("p1", 1, "Isti'adzah", "أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ"),
  K("p1", 1, "Surat yang tidak diawali basmalah", "At-Taubah"),
  K("p1", 2, "Ritme bacaan paling pelan", "Tahqiq"),
  K("p1", 2, "Ritme yang paling dianjurkan untuk belajar", "Tartil"),
  K("p1", 2, "Ritme cepat yang tetap menjaga hukum tajwid", "Hadr"),
  K("p1", 2, "Ritme sedang, di antara tartil dan hadr", "Tadwir"),
  K("p2", 1, "Makhraj", "Tempat keluarnya huruf saat diucapkan"),
  K("p2", 1, "Jumlah huruf hijaiyah", "28 huruf"),
  K("p2", 2, "Jumlah tempat keluar huruf (makhraj)", "17 tempat dalam 5 daerah"),
  K("p2", 2, "Al-Jauf", "Rongga mulut dan tenggorokan: huruf mad (ا و ي)"),
  K("p2", 2, "Pangkal tenggorokan", "ء هـ"),
  K("p2", 2, "Tengah tenggorokan", "ع ح"),
  K("p2", 2, "Ujung tenggorokan", "غ خ"),
  K("p2", 2, "Pangkal lidah (terdalam)", "ق"),
  K("p2", 2, "Tengah lidah", "ج ش ي"),
  K("p2", 3, "Tepi lidah dengan geraham atas", "ض"),
  K("p2", 3, "Ujung lidah dengan pangkal gigi seri atas", "ط د ت"),
  K("p2", 3, "Ujung lidah dengan ujung gigi seri atas", "ظ ذ ث"),
  K("p2", 2, "Dua bibir (Asy-Syafatain)", "ف و ب م"),
  K("p2", 3, "Al-Khaisyum (pangkal hidung)", "Tempat keluar ghunnah (dengung)"),
  K("p3", 1, "Tafkhim", "Dibaca tebal"),
  K("p3", 1, "Tarqiq", "Dibaca tipis"),
  K("p3", 2, "Huruf isti'la (selalu tebal)", "خ ص ض غ ط ق ظ"),
  K("p3", 2, "Huruf qalqalah", "ق ط ب ج د"),
  K("p3", 2, "Jembatan penghafal huruf qalqalah", "قُطْبُ جَدٍّ"),
  K("p3", 3, "Jembatan penghafal huruf hams", "فَحَثَّهُ شَخْصٌ سَكَتَ"),
  K("p3", 3, "Jembatan penghafal huruf syiddah", "أَجِدُكَ قَطَبْتَ"),
  K("p3", 3, "Jembatan penghafal huruf idzlaq", "فَرَّ مِنْ لُبّ"),
  K("p3", 2, "Huruf ithbaq", "ص ض ط ظ"),
  K("p3", 2, "Sifat shafir (desis seperti siulan)", "ص ز س"),
  K("p3", 3, "Sifat takrir", "ر (ujung lidah bergetar)"),
  K("p3", 3, "Sifat tafasysyi", "ش (desis menyebar di dalam mulut)"),
  K("p3", 3, "Sifat istithalah", "ض (suara memanjang di tepi lidah)"),
  K("p4", 1, "Izhar halqi", "Nun sukun/tanwin dibaca jelas bila bertemu ء ه ع ح غ خ"),
  K("p4", 2, "Idgham bighunnah", "Bertemu ي ن م و: dilebur disertai dengung"),
  K("p4", 2, "Idgham bilaghunnah", "Bertemu ل ر: dilebur tanpa dengung"),
  K("p4", 1, "Iqlab", "Bertemu ب: diubah menjadi mim disertai dengung"),
  K("p4", 2, "Ikhfa haqiqi", "Bertemu 15 huruf: dibaca samar disertai dengung"),
  K("p4", 3, "Nun sukun bertemu ya/wau dalam satu kata (الدُّنْيَا، بُنْيَانٌ)", "Izhar (tanpa peleburan)"),
  K("p4", 2, "Nun dan mim bertasydid", "Wajib berdengung sekitar dua ketukan"),
  K("p5", 1, "Ikhfa syafawi", "Mim sukun bertemu ب: dibaca samar dengan dengung"),
  K("p5", 1, "Idgham mimi (mutamatsilain)", "Mim sukun bertemu م: dilebur dengan dengung"),
  K("p5", 2, "Izhar syafawi", "Mim sukun bertemu 26 huruf selain ب dan م: dibaca jelas"),
  K("p6", 1, "Idgham", "Memasukkan satu huruf sukun ke huruf berikutnya"),
  K("p6", 2, "Idgham mutamatsilain", "Makhraj dan sifat sama"),
  K("p6", 2, "Idgham mutajanisain", "Makhraj sama, sifat beda"),
  K("p6", 3, "Idgham mutaqaribain", "Makhraj atau sifat berdekatan"),
  K("p6", 3, "Idgham kamil", "Huruf pertama lebur seluruhnya, sifatnya pun hilang"),
  K("p6", 3, "Idgham naqish", "Huruf pertama lebur, sebagian sifatnya masih terdengar"),
  K("p7", 1, "Huruf mad", "Alif setelah fathah, wau sukun setelah dhammah, ya sukun setelah kasrah"),
  K("p7", 1, "Mad ashliy (thabi'i)", "Dibaca 2 harakat"),
  K("p7", 2, "Mad wajib muttashil", "Mad dan hamzah dalam satu kata; 4 atau 5 harakat"),
  K("p7", 2, "Mad jaiz munfashil", "Mad di akhir kata, hamzah di awal kata berikutnya; 2, 4, atau 5 harakat"),
  K("p7", 2, "Mad badal", "Hamzah mendahului huruf mad; 2 harakat"),
  K("p7", 3, "Mad lazim kalimi mutsaqqal", "Huruf mad + huruf bertasydid dalam satu kata; 6 harakat"),
  K("p7", 3, "Mad 'iwadh", "Tanwin fathah di akhir kata menjadi alif saat waqaf; 2 harakat"),
  K("p8", 1, "Ra berharakat fathah atau dhammah", "Dibaca tebal (tafkhim)"),
  K("p8", 1, "Ra berharakat kasrah", "Dibaca tipis (tarqiq)"),
  K("p8", 2, "Ra sukun setelah fathah atau dhammah", "Dibaca tebal (tafkhim)"),
  K("p8", 3, "Ra sukun setelah kasrah asli tanpa huruf isti'la sesudahnya", "Dibaca tipis (tarqiq)"),
  K("p8", 3, "Ra waqaf setelah ya sukun (خَبِيرْ)", "Dibaca tipis (tarqiq)"),
];

export const MODUL_PAIRS: Pair[] = [
  ["Izhar halqi", "مِنْ هَادٍ"], ["Idgham bighunnah", "مَنْ يَقُولُ"], ["Idgham bilaghunnah", "مِنْ رَبِّهِمْ"], ["Iqlab", "مِنْ بَعْدِ"],
  ["Ikhfa haqiqi", "أَنْتُمْ"], ["Ikhfa syafawi", "تَرْمِيهِمْ بِحِجَارَةٍ"], ["Idgham mimi", "لَهُمْ مَا"], ["Izhar syafawi", "هُمْ فِيهَا"],
  ["Pangkal tenggorokan", "ء ه"], ["Tengah tenggorokan", "ع ح"], ["Ujung tenggorokan", "غ خ"], ["Pangkal lidah", "ق"],
  ["Tengah lidah", "ج ش ي"], ["Tepi lidah", "ض"], ["Dua bibir", "ب م"], ["Mad badal", "آمَنُوا"],
];

export const MODUL_SORTS: Sortable[] = [
  { title: "Hukum Nun Sukun & Tanwin", categories: ["Izhar halqi", "Idgham", "Iqlab", "Ikhfa haqiqi"], items: [
    ["مِنْ هَادٍ", 0], ["مِنْ عِلْمٍ", 0], ["مِنْ غِلٍّ", 0], ["مَنْ يَقُولُ", 1], ["مِنْ نَصِيرٍ", 1], ["مِنْ رَبِّهِمْ", 1], ["مِنْ لَدُنْهُ", 1], ["مِنْ وَلِيٍّ", 1],
    ["مِنْ بَعْدِ", 2], ["سَمِيعٌ بَصِيرٌ", 2], ["مِنْ ثَمَرَةٍ", 3], ["أَنْتُمْ", 3], ["مَنْ كَانَ", 3], ["مِنْ قَبْلُ", 3],
  ] },
  { title: "Panjang Mad", categories: ["2 harakat", "4–5 harakat", "6 harakat"], items: [
    ["قَالَ", 0], ["يَقُولُ", 0], ["قِيلَ", 0], ["آمَنُوا", 0], ["جَاءَ", 1], ["مَالَهُ أَخْلَدَهُ", 1], ["الضَّالِّينَ", 2], ["آلْآنَ", 2],
  ] },
  { title: "Tebal atau Tipis?", categories: ["Tebal (isti'la)", "Tipis"], items: [
    ["ص", 0], ["ض", 0], ["ط", 0], ["ظ", 0], ["ق", 0], ["خ", 0], ["غ", 0], ["س", 1], ["ت", 1], ["د", 1], ["ذ", 1], ["ك", 1], ["ب", 1], ["م", 1],
  ] },
  { title: "Ra: Tebal atau Tipis?", categories: ["Tafkhim (tebal)", "Tarqiq (tipis)"], items: [
    ["رَبَّ", 0], ["رُسُلٌ", 0], ["أَرْسَلَ", 0], ["يُرْزَقُونَ", 0], ["قِرْطَاسٍ", 0], ["رِزْقًا", 1], ["فِرْعَوْنَ", 1], ["مِرْيَةٍ", 1], ["خَبِيرْ", 1],
  ] },
  { title: "Daerah Makhraj", categories: ["Tenggorokan", "Lidah", "Dua bibir"], items: [
    ["ء", 0], ["ع", 0], ["ح", 0], ["غ", 0], ["خ", 0], ["ق", 1], ["ك", 1], ["ج", 1], ["ض", 1], ["ل", 1], ["ر", 1], ["ص", 1], ["ف", 2], ["ب", 2], ["م", 2], ["و", 2],
  ] },
  { title: "Huruf Qalqalah", categories: ["Huruf qalqalah", "Bukan qalqalah"], items: [
    ["ق", 0], ["ط", 0], ["ب", 0], ["ج", 0], ["د", 0], ["ك", 1], ["ت", 1], ["س", 1], ["ر", 1], ["ل", 1],
  ] },
];

export const MODUL_SCRAMBLES: (Scramble & { t: string })[] = [
  { t: "p1", word: "TARTIL", hint: "Ritme yang paling dianjurkan untuk belajar" },
  { t: "p1", word: "TAHQIQ", hint: "Ritme bacaan paling pelan" },
  { t: "p1", word: "TADWIR", hint: "Ritme sedang, di antara tartil dan hadr" },
  { t: "p2", word: "MAKHRAJ", hint: "Tempat keluarnya huruf" },
  { t: "p3", word: "TAFKHIM", hint: "Dibaca tebal" },
  { t: "p3", word: "TARQIQ", hint: "Dibaca tipis" },
  { t: "p3", word: "QALQALAH", hint: "Memantul saat sukun" },
  { t: "p3", word: "SHAFIR", hint: "Sifat desis seperti siulan: ص ز س" },
  { t: "p3", word: "TAKRIR", hint: "Sifat ra: ujung lidah bergetar" },
  { t: "p3", word: "GHUNNAH", hint: "Dengung yang keluar dari hidung" },
  { t: "p3", word: "ITHBAQ", hint: "Lidah menempel ke langit-langit: ص ض ط ظ" },
  { t: "p4", word: "IQLAB", hint: "Nun sukun bertemu ba, diubah menjadi mim" },
  { t: "p4", word: "IZHAR", hint: "Dibaca jelas" },
  { t: "p4", word: "IKHFA", hint: "Dibaca samar disertai dengung" },
  { t: "p4", word: "TASYDID", hint: "Tanda huruf dilipatgandakan" },
  { t: "p6", word: "IDGHAM", hint: "Memasukkan satu huruf sukun ke huruf berikutnya" },
  { t: "p6", word: "KAMIL", hint: "Idgham yang sempurna" },
  { t: "p6", word: "NAQISH", hint: "Idgham yang kurang sempurna" },
  { t: "p7", word: "ASHLIY", hint: "Mad asal, dibaca 2 harakat" },
  { t: "p7", word: "BADAL", hint: "Mad: hamzah mendahului huruf mad" },
  { t: "p7", word: "IWADH", hint: "Mad: tanwin fathah menjadi alif saat waqaf" },
];
