// Modul Tahsin — Tajwid Praktis (mengikuti urutan pelajaran pada metode Asy-Syafi'i).
// Seluruh teks ditulis ulang dengan bahasa sendiri sebagai bahan ajar; cocokkan dengan buku rujukan guru.

export type Block =
  | { t: "p"; text: string }
  | { t: "h"; text: string }
  | { t: "list"; items: string[]; ordered?: boolean }
  | { t: "arab"; text: string; latin?: string; arti?: string }
  | { t: "box"; kind: "tip" | "warn" | "key"; title: string; text: string }
  | { t: "table"; head: string[]; rows: string[][] }
  | { t: "svg"; name: string; caption?: string }
  // Gambar buatan pengajar: taruh berkas di public/modul/img/. Bila berkas belum ada, blok ini tidak ditampilkan.
  | { t: "img"; src: string; alt: string; caption?: string };

export type QuizItem = { q: string; options: string[]; answer: number; why: string };

export type Section = { id: string; title: string; blocks: Block[] };
export type Chapter = {
  id: string;
  no: string; // "I", "II", ...
  title: string;
  goals: string[];
  sections: Section[];
  quiz: QuizItem[];
};

export const CHAPTERS_1_2: Chapter[] = [
  {
    id: "p1",
    no: "I",
    title: "Cara Membaca Isti'adzah, Basmalah, dan Awal Surat",
    goals: [
      "Melafalkan isti'adzah dan basmalah dengan benar",
      "Mengenal cara menyambung isti'adzah, basmalah, dan awal surat",
      "Mengenal cara menyambung akhir surat dengan surat berikutnya, dan cara yang tidak dibolehkan",
      "Mengenal tingkatan kecepatan bacaan (tahqiq, tartil, tadwir, hadr)",
    ],
    sections: [
      {
        id: "isti-adzah",
        title: "1. Isti'adzah dan Basmalah",
        blocks: [
          { t: "p", text: "Sebelum mulai membaca Al-Qur'an kita memohon perlindungan Allah dari godaan setan. Bacaan ini disebut isti'adzah. Setelah itu, setiap surat dibuka dengan basmalah." },
          { t: "arab", text: "أَعُوذُ بِاللّٰهِ مِنَ الشَّيْطَانِ الرَّجِيمِ", latin: "A'ūdzu billāhi minasy-syaithānir-rajīm", arti: "Aku berlindung kepada Allah dari setan yang terkutuk." },
          { t: "arab", text: "بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيمِ", latin: "Bismillāhir-raḥmānir-raḥīm", arti: "Dengan nama Allah Yang Maha Pengasih, Maha Penyayang." },
          { t: "box", kind: "key", title: "Ingat", text: "Basmalah dibaca di awal setiap surat, kecuali Surat At-Taubah. Isti'adzah dibaca sekali saat mulai membaca, baik dari awal surat maupun dari tengah surat." },
        ],
      },
      {
        id: "sambung-awal",
        title: "2. Menyambung Isti'adzah, Basmalah, dan Awal Surat",
        blocks: [
          { t: "p", text: "Saat memulai surat dari awal, ada tiga bagian bacaan: isti'adzah, basmalah, dan ayat pertama. Boleh dipisah dengan berhenti sejenak (bernapas), boleh disambung. Empat cara yang dikenal:" },
          {
            t: "table",
            head: ["Cara", "Isti'adzah → Basmalah", "Basmalah → Awal surat"],
            rows: [
              ["1", "berhenti", "berhenti"],
              ["2", "disambung", "berhenti"],
              ["3", "berhenti", "disambung"],
              ["4", "disambung", "disambung"],
            ],
          },
          { t: "box", kind: "tip", title: "Tips latihan", text: "Pemula cukup melatih Cara 1 (berhenti di tiap bagian) agar bacaan jelas. Setelah lancar, coba Cara 4 dalam satu napas." },
          { t: "box", kind: "warn", title: "Cocokkan dengan buku", text: "Cara yang diajarkan sebagai pilihan utama di kelas dapat berbeda antarbuku. Ikuti buku rujukan guru." },
        ],
      },
      {
        id: "dua-surat",
        title: "3. Menyambung Akhir Surat dengan Surat Berikutnya",
        blocks: [
          { t: "p", text: "Jika membaca dua surat berurutan, ada tiga cara yang dibolehkan di antara akhir surat pertama, basmalah, dan awal surat kedua:" },
          { t: "list", ordered: true, items: [
            "Berhenti di akhir surat, berhenti lagi di akhir basmalah, lalu mulai surat berikutnya.",
            "Berhenti di akhir surat, lalu basmalah disambung dengan awal surat berikutnya.",
            "Akhir surat, basmalah, dan awal surat berikutnya dibaca bersambung.",
          ] },
          { t: "box", kind: "warn", title: "Cara yang salah (tidak dibolehkan)", text: "Menyambung akhir surat dengan basmalah, lalu berhenti di basmalah dan mulai surat baru. Ini keliru karena basmalah terdengar seperti penutup surat sebelumnya, padahal ia pembuka surat berikutnya." },
          { t: "p", text: "Pengecualian: antara akhir Surat Al-Anfal dan awal Surat At-Taubah tidak ada basmalah. Bacaan boleh diberi jeda singkat tanpa napas (saktah), berhenti, atau disambung langsung." },
        ],
      },
      {
        id: "ritme",
        title: "4. Kecepatan (Ritme) Bacaan",
        blocks: [
          { t: "p", text: "Tajwid tetap dijaga pada semua kecepatan. Perbedaannya hanya pada tempo membaca." },
          { t: "svg", name: "ritme-bacaan", caption: "Empat tingkatan kecepatan bacaan" },
          {
            t: "table",
            head: ["Tingkat", "Ciri", "Dipakai untuk"],
            rows: [
              ["Tahqiq", "Sangat pelan, setiap huruf dipenuhi haknya", "Latihan pemula dan guru yang mengajar"],
              ["Tartil", "Tenang, jelas, sambil merenungi bacaan", "Bacaan sehari-hari dan setoran"],
              ["Tadwir", "Sedang, di antara tartil dan hadr", "Bacaan imam atau sebagai pengulangan"],
              ["Hadr", "Cepat, tetapi hukum tajwid tetap dijaga", "Mengulang hafalan (muroja'ah)"],
            ],
          },
          { t: "box", kind: "key", title: "Pegangan", text: "Cepat bukan berarti boleh asal. Saat belajar, pilih tartil agar makhraj dan hukum tajwid terdengar jelas." },
        ],
      },
    ],
    quiz: [
      { q: "Basmalah dibaca di awal setiap surat, kecuali …", options: ["Al-Fatihah", "At-Taubah", "Al-Baqarah", "Al-Ikhlas"], answer: 1, why: "Surat At-Taubah tidak dibuka dengan basmalah." },
      { q: "Bacaan 'A'ūdzu billāhi minasy-syaithānir-rajīm' disebut …", options: ["Basmalah", "Tahmid", "Isti'adzah", "Takbir"], answer: 2, why: "Itu isti'adzah, permohonan perlindungan dari setan." },
      { q: "Tempo bacaan yang tenang dan jelas, dipakai untuk bacaan dan setoran sehari-hari, disebut …", options: ["Hadr", "Tadwir", "Tahqiq", "Tartil"], answer: 3, why: "Tartil adalah tempo tenang dan jelas." },
      { q: "Cara yang TIDAK dibolehkan di antara dua surat adalah …", options: ["Semuanya disambung", "Basmalah disambung dengan awal surat kedua", "Akhir surat disambung basmalah lalu berhenti di basmalah", "Berhenti di akhir surat dan berhenti di basmalah"], answer: 2, why: "Menyambung akhir surat dengan basmalah lalu berhenti di basmalah keliru." },
    ],
  },
  {
    id: "p2",
    no: "II",
    title: "Makharijul Huruf (Tempat Keluar Huruf)",
    goals: [
      "Memahami arti makhraj dan pembagiannya menjadi lima daerah",
      "Menghafal huruf-huruf pada tiap daerah makhraj",
      "Melatih pengucapan huruf dengan harakat sukun/fathah setelah hamzah",
    ],
    sections: [
      {
        id: "arti",
        title: "1. Apa itu Makhraj?",
        blocks: [
          { t: "p", text: "Makhraj ialah tempat keluarnya huruf saat kita mengucapkannya. Huruf hijaiyah berjumlah 28 dan keluar dari lima daerah umum, yang dirinci menjadi 17 tempat." },
          { t: "svg", name: "pembagian-makhraj", caption: "Lima daerah dan 17 tempat keluar huruf" },
          { t: "box", kind: "tip", title: "Cara mencoba makhraj", text: "Beri huruf harakat sukun dan awali dengan hamzah, misalnya اَبْ، اَتْ، اَثْ. Perhatikan di mana suara tertahan. Itulah makhrajnya." },
        ],
      },
      {
        id: "jauf",
        title: "2. Al-Jauf (Rongga Mulut dan Tenggorokan)",
        blocks: [
          { t: "p", text: "Suara memanjang mengikuti udara dari rongga mulut dan tenggorokan. Huruf yang keluar dari sini adalah huruf mad:" },
          { t: "list", items: [
            "Alif (ا) sukun setelah huruf berharakat fathah",
            "Wau (و) sukun setelah huruf berharakat dhammah",
            "Ya (ي) sukun setelah huruf berharakat kasrah",
          ] },
          { t: "arab", text: "قَالَ  ·  يَقُولُ  ·  قِيلَ", latin: "qāla · yaqūlu · qīla" },
        ],
      },
      {
        id: "halq",
        title: "3. Al-Halq (Tenggorokan)",
        blocks: [
          { t: "p", text: "Tenggorokan memiliki tiga tempat dengan enam huruf, diurut dari bagian terdalam." },
          {
            t: "table",
            head: ["Bagian", "Huruf", "Contoh"],
            rows: [
              ["Pangkal (terdalam)", "ء  هـ", "اَءْ · اَهْ"],
              ["Tengah", "ع  ح", "اَعْ · اَحْ"],
              ["Ujung (terdekat mulut)", "غ  خ", "اَغْ · اَخْ"],
            ],
          },
          { t: "box", kind: "warn", title: "Sering keliru", text: "Huruf ع (ain) sering dibaca seperti hamzah atau ghain. Ain keluar dari tengah tenggorokan dengan suara tertahan di tenggorokan, bukan di mulut." },
        ],
      },
      {
        id: "lisan",
        title: "4. Al-Lisan (Lidah)",
        blocks: [
          { t: "p", text: "Lidah adalah daerah terbanyak: 10 tempat dengan 18 huruf. Urutannya dari pangkal lidah menuju ujung lidah." },
          {
            t: "table",
            head: ["No", "Huruf", "Tempat keluar"],
            rows: [
              ["1", "ق", "Pangkal lidah (terdalam) dengan langit-langit lunak"],
              ["2", "ك", "Pangkal lidah, sedikit lebih ke depan dari ق"],
              ["3", "ج ش ي", "Tengah lidah dengan langit-langit keras"],
              ["4", "ض", "Tepi lidah dengan geraham atas"],
              ["5", "ل", "Tepi depan lidah dengan gusi atas"],
              ["6", "ن", "Ujung lidah dengan gusi atas (sedikit di bawah ل)"],
              ["7", "ر", "Ujung lidah, lebih ke arah punggung lidah dari ن"],
              ["8", "ط د ت", "Ujung lidah dengan pangkal gigi seri atas"],
              ["9", "ص ز س", "Ujung lidah dekat gigi seri bawah"],
              ["10", "ظ ذ ث", "Ujung lidah dengan ujung gigi seri atas"],
            ],
          },
          { t: "box", kind: "key", title: "Ujung sama, sifat beda", text: "ص dan س keluar dari tempat yang berdekatan. Bedanya ada pada sifat: ص dibaca tebal (lidah bagian belakang naik), س dibaca tipis. Pembahasan lengkapnya ada di Pelajaran III (Sifat Huruf)." },
        ],
      },
      {
        id: "syafatain",
        title: "5. Asy-Syafatain (Dua Bibir)",
        blocks: [
          {
            t: "table",
            head: ["Huruf", "Cara keluar"],
            rows: [
              ["ف", "Ujung gigi seri atas menyentuh bagian dalam bibir bawah"],
              ["و", "Kedua bibir membulat, tanpa menutup rapat"],
              ["ب  م", "Kedua bibir bertemu rapat"],
            ],
          },
        ],
      },
      {
        id: "khaisyum",
        title: "6. Al-Khaisyum (Pangkal Hidung)",
        blocks: [
          { t: "p", text: "Tempat keluarnya ghunnah (dengung): suara yang keluar melalui hidung pada nun dan mim bertasydid, serta pada hukum-hukum nun sukun/tanwin dan mim sukun yang akan dipelajari pada pelajaran berikutnya." },
          { t: "arab", text: "إِنَّ  ·  ثُمَّ", latin: "inna · tsumma", arti: "Tahan dengung sekitar dua ketukan." },
        ],
      },
    ],
    quiz: [
      { q: "Berapa jumlah tempat keluar huruf (makhraj) menurut pembagian umum?", options: ["5", "10", "17", "28"], answer: 2, why: "Lima daerah yang dirinci menjadi 17 tempat." },
      { q: "Huruf ع dan ح keluar dari …", options: ["Pangkal tenggorokan", "Tengah tenggorokan", "Ujung tenggorokan", "Pangkal lidah"], answer: 1, why: "Ain dan ha keluar dari tengah tenggorokan." },
      { q: "Daerah dengan makhraj terbanyak adalah …", options: ["Al-Jauf", "Al-Halq", "Al-Lisan", "Asy-Syafatain"], answer: 2, why: "Al-Lisan memiliki 10 tempat dan 18 huruf." },
      { q: "Huruf ب dan م keluar dari …", options: ["Dua bibir", "Pangkal hidung", "Tengah lidah", "Rongga mulut"], answer: 0, why: "Keduanya keluar dari dua bibir yang bertemu rapat." },
      { q: "Tempat keluarnya ghunnah (dengung) adalah …", options: ["Al-Jauf", "Al-Halq", "Al-Khaisyum", "Al-Lisan"], answer: 2, why: "Ghunnah keluar dari pangkal hidung (al-khaisyum)." },
    ],
  },
];

