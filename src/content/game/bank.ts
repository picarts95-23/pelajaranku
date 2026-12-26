// Bank permainan belajar. Konten ditulis sendiri sebagai bahan latihan ringan.
export type Mc = { q: string; o: string[]; a: number };
export type Pair = [string, string];
export type Sortable = { title: string; categories: string[]; items: [string, number][] };
export type Scramble = { word: string; hint: string };
export type SubjectBank = { id: string; label: string; emoji: string; mc: Mc[]; pairs: Pair[]; sorts: Sortable[]; scrambles: Scramble[] };

const mc = (q: string, o: string[], a: number): Mc => ({ q, o, a });

export const TAJWID: SubjectBank = {
  id: "tajwid", label: "Tajwid & Tahsin", emoji: "📖",
  mc: [
    mc("Nun sukun bertemu huruf ب disebut ...", ["Izhar", "Iqlab", "Ikhfa", "Idgham"], 1),
    mc("Huruf idgham bighunnah ialah ...", ["ل ر", "ي ن م و", "ء ه", "ب"], 1),
    mc("Banyaknya huruf izhar halqi ialah ...", ["4", "5", "6", "15"], 2),
    mc("Panjang mad thabi'i ialah ...", ["2 harakat", "4 harakat", "5 harakat", "6 harakat"], 0),
    mc("Panjang mad lazim ialah ...", ["2 harakat", "4 harakat", "5 harakat", "6 harakat"], 3),
    mc("Banyaknya huruf ikhfa haqiqi ialah ...", ["6", "10", "15", "17"], 2),
    mc("مِنْ رَبِّهِمْ dibaca dengan hukum ...", ["Idgham bilaghunnah", "Iqlab", "Ikhfa", "Izhar"], 0),
    mc("يَعْتَصِمْ بِاللَّهِ dibaca dengan hukum ...", ["Izhar syafawi", "Ikhfa syafawi", "Idgham mimi", "Iqlab"], 1),
    mc("لَهُمْ مَا dibaca dengan hukum ...", ["Idgham mimi", "Ikhfa syafawi", "Izhar syafawi", "Izhar halqi"], 0),
    mc("جَاءَ termasuk mad ...", ["Thabi'i", "Wajib muttashil", "Badal", "Lin"], 1),
    mc("Huruf qalqalah ialah ...", ["ق ط ب ج د", "ص ز س", "و ي", "ن م"], 0),
    mc("Sifat ghunnah ada pada huruf ...", ["ن م", "ل ر", "ق ك", "ء ه"], 0),
    mc("رِزْقًا: huruf ra dibaca ...", ["Tebal", "Tipis", "Qalqalah", "Idgham"], 1),
    mc("الضَّالِّينَ termasuk mad ...", ["Lazim kalimi mutsaqqal", "'Aridh lis sukun", "Badal", "Jaiz munfashil"], 0),
    mc("أَنْعَمْتَ dibaca dengan hukum ...", ["Izhar halqi", "Ikhfa", "Iqlab", "Idgham"], 0),
    mc("Jumlah huruf isti'la (selalu tebal) ialah ...", ["5", "6", "7", "10"], 2),
    mc("Huruf ف keluar dari ...", ["Dua bibir", "Bibir bawah dan ujung gigi seri atas", "Tenggorokan", "Pangkal lidah"], 1),
    mc("Huruf ق keluar dari ...", ["Pangkal lidah paling belakang", "Ujung lidah", "Tengah lidah", "Bibir"], 0),
    mc("نَسْتَعِينُ ketika waqaf termasuk mad ...", ["'Aridh lis sukun", "Lazim", "Badal", "Wajib muttashil"], 0),
    mc("Saktah dalam Al-Kahf ayat 1 terdapat pada kata ...", ["عِوَجَا", "الْكِتَابَ", "قَيِّمًا", "عَبْدِهِ"], 0),
    mc("مَنْ يَقُولُ dibaca dengan hukum ...", ["Izhar", "Idgham bighunnah", "Ikhfa", "Iqlab"], 1),
    mc("عَذَابٌ أَلِيمٌ dibaca dengan hukum ...", ["Izhar halqi", "Ikhfa", "Iqlab", "Idgham bighunnah"], 0),
    mc("Mim sukun bertemu ب disebut ...", ["Ikhfa syafawi", "Idgham mimi", "Izhar syafawi", "Iqlab"], 0),
    mc("Surat yang tidak diawali basmalah ialah ...", ["Al-Fatihah", "At-Taubah", "Al-Ikhlas", "An-Nas"], 1),
  ],
  pairs: [
    ["Iqlab", "مِنْ بَعْدِ"], ["Izhar halqi", "مِنْ هَادٍ"], ["Idgham bighunnah", "مَنْ يَقُولُ"], ["Idgham bilaghunnah", "مِنْ رَبِّهِمْ"],
    ["Ikhfa haqiqi", "أَنْتُمْ"], ["Ikhfa syafawi", "يَعْتَصِمْ بِاللَّهِ"], ["Idgham mimi", "لَهُمْ مَا"], ["Izhar syafawi", "لَكُمْ دِينُكُمْ"],
    ["Pangkal lidah", "ق"], ["Bibir bawah + gigi seri atas", "ف"], ["Tengah tenggorokan", "ع"], ["Pangkal tenggorokan", "ء"], ["Ujung tenggorokan", "غ"], ["Tepi lidah", "ض"],
  ],
  sorts: [
    { title: "Hukum Nun Sukun & Tanwin", categories: ["Izhar", "Idgham", "Iqlab", "Ikhfa"], items: [
      ["مِنْ هَادٍ", 0], ["أَنْعَمْتَ", 0], ["مِنْ غِلٍّ", 0], ["مَنْ يَقُولُ", 1], ["مِنْ رَبِّهِمْ", 1], ["مِنْ مَالٍ", 1], ["مِنْ لَدُنْهُ", 1],
      ["مِنْ بَعْدِ", 2], ["سَمِيعٌ بَصِيرٌ", 2], ["أَنْبِئْهُمْ", 2], ["أَنْتُمْ", 3], ["مِنْ قَبْلُ", 3], ["مَنْ كَانَ", 3], ["يَنْظُرُونَ", 3], ["مِنْ جُوعٍ", 3],
    ] },
    { title: "Panjang Mad", categories: ["2 harakat", "4–5 harakat", "6 harakat"], items: [
      ["قَالَ", 0], ["يَقُولُ", 0], ["قِيلَ", 0], ["آمَنُوا", 0], ["إِيمَانًا", 0], ["جَاءَ", 1], ["السَّمَاءِ", 1], ["سُوءٍ", 1], ["الضَّالِّينَ", 2], ["الْحَاقَّةُ", 2], ["الطَّامَّةُ", 2],
    ] },
  ],
  scrambles: [
    { word: "TAFKHIM", hint: "Bacaan tebal" }, { word: "TARQIQ", hint: "Bacaan tipis" }, { word: "IQLAB", hint: "Nun sukun bertemu ba" },
    { word: "IZHAR", hint: "Dibaca jelas" }, { word: "IKHFA", hint: "Dibaca samar" }, { word: "MAKHRAJ", hint: "Tempat keluar huruf" },
    { word: "TARTIL", hint: "Ritme pelan dan tenang" }, { word: "TAHQIQ", hint: "Ritme paling pelan" }, { word: "QALQALAH", hint: "Memantul saat sukun" },
    { word: "GHUNNAH", hint: "Dengung" },
  ],
};

export const BINDO: SubjectBank = {
  id: "bindo", label: "Bahasa Indonesia", emoji: "✍️",
  mc: [
    mc("Kata baku yang benar ialah ...", ["apotik", "apotek", "apoteck", "aphotek"], 1),
    mc("Kata baku yang benar ialah ...", ["resiko", "risiko", "risigo", "rissiko"], 1),
    mc("Kata baku yang benar ialah ...", ["praktek", "praktik", "praktic", "praktis"], 1),
    mc("Kata baku yang benar ialah ...", ["nasehat", "nasihat", "nasiat", "nasyihat"], 1),
    mc("Kata baku yang benar ialah ...", ["analisa", "analisis", "analis-is", "anallisis"], 1),
    mc("me- + tulis menjadi ...", ["mentulis", "menulis", "memtulis", "menulis-kan"], 1),
    mc("me- + sapu menjadi ...", ["mesapu", "menyapu", "mensapu", "memsapu"], 1),
    mc("me- + pukul menjadi ...", ["mempukul", "memukul", "mengpukul", "menpukul"], 1),
    mc("\"Angin berbisik di telingaku.\" termasuk majas ...", ["Hiperbola", "Personifikasi", "Metafora", "Ironi"], 1),
    mc("\"Tangisnya membanjiri seluruh rumah.\" termasuk majas ...", ["Hiperbola", "Litotes", "Simile", "Eufemisme"], 0),
    mc("\"Wajahnya secerah bulan purnama.\" termasuk majas ...", ["Simile (perumpamaan)", "Personifikasi", "Ironi", "Sinisme"], 0),
    mc("Sinonim kata \"pandai\" ialah ...", ["Bodoh", "Pintar", "Malas", "Rajin"], 1),
    mc("Antonim kata \"tinggi\" ialah ...", ["Besar", "Rendah", "Panjang", "Luas"], 1),
    mc("Unsur intrinsik cerita pendek adalah ...", ["Tema, alur, tokoh, latar", "Biografi pengarang", "Nilai ekonomi", "Penerbit"], 0),
    mc("Gagasan utama paragraf deduktif terletak di ...", ["Awal paragraf", "Akhir paragraf", "Tengah paragraf", "Tidak ada"], 0),
    mc("Tanda baca di akhir kalimat tanya ialah ...", ["Titik", "Koma", "Tanda tanya", "Titik dua"], 2),
    mc("Penulisan yang benar ialah ...", ["di rumah", "dirumah", "di-rumah", "dI rumah"], 0),
    mc("Pantun terdiri atas ... baris dalam satu bait.", ["2", "3", "4", "6"], 2),
    mc("Dua baris pertama pantun disebut ...", ["Isi", "Sampiran", "Amanat", "Tema"], 1),
    mc("Teks prosedur berisi ...", ["Langkah-langkah melakukan sesuatu", "Cerita khayal", "Pendapat pribadi", "Puisi"], 0),
    mc("Arti ungkapan \"kambing hitam\" ialah ...", ["Hewan peliharaan", "Orang yang dipersalahkan", "Orang pelit", "Orang kaya"], 1),
    mc("Kalimat yang berisi pendapat pribadi disebut ...", ["Fakta", "Opini", "Definisi", "Data"], 1),
    mc("Huruf kapital dipakai pada ...", ["Awal kalimat", "Tengah kata", "Akhir kalimat", "Semua kata kerja"], 0),
  ],
  pairs: [
    ["apotek", "apotik"], ["risiko", "resiko"], ["analisis", "analisa"], ["nasihat", "nasehat"], ["praktik", "praktek"], ["sistem", "sistim"], ["kualitas", "kwalitas"], ["ijazah", "ijasah"],
  ].map(([a, b]) => [`Baku: ${a}`, `Tidak baku: ${b}`] as Pair),
  sorts: [
    { title: "Jenis Kata", categories: ["Kata benda", "Kata kerja", "Kata sifat"], items: [
      ["meja", 0], ["buku", 0], ["sekolah", 0], ["guru", 0], ["berlari", 1], ["menulis", 1], ["membaca", 1], ["tidur", 1], ["indah", 2], ["rajin", 2], ["tinggi", 2], ["cantik", 2],
    ] },
    { title: "Fakta atau Opini?", categories: ["Fakta", "Opini"], items: [
      ["Bumi mengelilingi matahari", 0], ["Satu minggu terdiri atas tujuh hari", 0], ["Paus bernapas dengan paru-paru", 0], ["Air mendidih pada suhu 100°C di permukaan laut", 0],
      ["Film itu sangat membosankan", 1], ["Matematika pelajaran paling menyenangkan", 1], ["Rasa durian paling enak sedunia", 1], ["Jakarta lebih indah daripada Bandung", 1],
    ] },
  ],
  scrambles: [
    { word: "PARAGRAF", hint: "Kumpulan kalimat dengan satu gagasan pokok" }, { word: "SINONIM", hint: "Persamaan kata" }, { word: "ANTONIM", hint: "Lawan kata" },
    { word: "METAFORA", hint: "Majas perbandingan langsung tanpa kata seperti" }, { word: "PANTUN", hint: "Puisi lama empat baris" }, { word: "SAMPIRAN", hint: "Dua baris awal pantun" },
    { word: "EJAAN", hint: "Aturan penulisan huruf dan tanda baca" }, { word: "KONJUNGSI", hint: "Kata penghubung" }, { word: "PERSONIFIKASI", hint: "Benda mati bertingkah seperti manusia" },
    { word: "CERPEN", hint: "Cerita pendek" },
  ],
};

export const HIJAIYAH: SubjectBank = {
  id: "hijaiyah", label: "Hijaiyah & Makhraj", emoji: "🕌",
  mc: [
    mc("Huruf hijaiyah berjumlah ...", ["26", "28", "30", "33"], 1),
    mc("Huruf yang bertitik tiga di atas ialah ...", ["ث ش", "ب ت", "ج خ", "د ذ"], 0),
    mc("Huruf yang bertitik satu di bawah ialah ...", ["ب ج", "ت ث", "ز ر", "ف ق"], 0),
    mc("Huruf yang tidak dapat disambung dengan huruf sesudahnya ialah ...", ["ا د ذ ر ز و", "ب ت ث", "س ش ص", "ف ق ك"], 0),
    mc("Huruf ع keluar dari ...", ["Pangkal tenggorokan", "Tengah tenggorokan", "Ujung tenggorokan", "Bibir"], 1),
    mc("Huruf و ب م keluar dari ...", ["Dua bibir", "Tenggorokan", "Lidah", "Hidung"], 0),
    mc("Huruf ص dibaca ...", ["Tebal", "Tipis", "Memantul", "Berdengung"], 0),
    mc("Huruf س dibaca ...", ["Tebal", "Tipis", "Memantul", "Berdengung"], 1),
    mc("Huruf mad ada tiga: alif, wau, dan ...", ["Nun", "Ya", "Mim", "Ha"], 1),
    mc("Harakat fathah dibaca dengan bunyi ...", ["a", "i", "u", "e"], 0),
    mc("Harakat kasrah dibaca dengan bunyi ...", ["a", "i", "u", "o"], 1),
    mc("Harakat dhammah dibaca dengan bunyi ...", ["a", "i", "u", "e"], 2),
  ],
  pairs: TAJWID.pairs.slice(8),
  sorts: [
    { title: "Tebal atau Tipis?", categories: ["Tebal", "Tipis"], items: [
      ["ص", 0], ["ض", 0], ["ط", 0], ["ظ", 0], ["ق", 0], ["خ", 0], ["غ", 0], ["س", 1], ["ت", 1], ["د", 1], ["ذ", 1], ["ك", 1], ["ب", 1], ["م", 1],
    ] },
  ],
  scrambles: [
    { word: "HIJAIYAH", hint: "Nama huruf Arab" }, { word: "FATHAH", hint: "Harakat di atas, bunyi a" }, { word: "KASRAH", hint: "Harakat di bawah, bunyi i" },
    { word: "DHAMMAH", hint: "Harakat bunyi u" }, { word: "SUKUN", hint: "Tanda mati" }, { word: "TASYDID", hint: "Tanda huruf rangkap" },
    { word: "TANWIN", hint: "Dua harakat di akhir kata" }, { word: "MAKHRAJ", hint: "Tempat keluar huruf" },
  ],
};

export const SUBJECTS: SubjectBank[] = [TAJWID, BINDO, HIJAIYAH];
