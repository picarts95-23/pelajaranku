// Bank soal bertingkat untuk Game: setiap soal punya materi/BAB (t) dan tingkat kesulitan (d: 1 mudah, 2 sedang, 3 sulit).
import { TAJWID, BINDO, HIJAIYAH, type Pair, type Sortable, type Scramble } from "./bank";
import { BAB_QUESTIONS, BAB_TOPICS } from "./bab";
import { CARDS, VOCAB_TOPICS, vocabQuestions, vocabWords, type Card } from "./vocab";

export type Diff = 1 | 2 | 3;
export type Q = { q: string; o: string[]; a: number; t: string; d: Diff };
export type Topic = { id: string; label: string };
export type GameSubject = {
  id: string; label: string; emoji: string; gradient: string;
  topics: Topic[]; mc: Q[]; pairs: Pair[]; sorts: Sortable[]; scrambles: Scramble[];
  /** Kartu kosakata (Flashcard) dan kata teka-teki (Susun Kata); materi = id topik. */
  cards: Card[]; words: { word: string; hint: string; t: string }[];
};

export const DIFF_LABEL: Record<number, string> = { 0: "Semua tingkat", 1: "Mudah", 2: "Sedang", 3: "Sulit" };

/** Soal baru: jawaban benar ditulis PERTAMA, urutan pilihan diacak saat dimainkan. */
const x = (t: string, d: Diff, q: string, ...o: string[]): Q => ({ q, o, a: 0, t, d });

/** Beri label materi & tingkat pada soal lama berdasarkan urutan: [materi, tingkat] per indeks. */
const tag = (src: { q: string; o: string[]; a: number }[], meta: [string, Diff][]): Q[] =>
  src.map((m, i) => ({ ...m, t: meta[i]?.[0] ?? "umum", d: meta[i]?.[1] ?? 2 }));

const tajwidOld = tag(TAJWID.mc, [
  ["nun", 1], ["nun", 2], ["nun", 1], ["mad", 1], ["mad", 1], ["nun", 2], ["nun", 2], ["mim", 2], ["mim", 2], ["mad", 2], ["sifat", 1], ["sifat", 1],
  ["sifat", 2], ["mad", 3], ["nun", 2], ["sifat", 2], ["makhraj", 2], ["makhraj", 2], ["mad", 3], ["umum", 3], ["nun", 2], ["nun", 2], ["mim", 1], ["umum", 1],
]);
const bindoOld = tag(BINDO.mc, [
  ["ejaan", 1], ["ejaan", 1], ["ejaan", 1], ["ejaan", 1], ["ejaan", 2], ["morfologi", 2], ["morfologi", 2], ["morfologi", 2], ["majas", 1], ["majas", 2], ["majas", 2], ["kosakata", 1],
  ["kosakata", 1], ["prosa", 1], ["paragraf", 2], ["ejaan", 1], ["ejaan", 1], ["puisi", 1], ["puisi", 1], ["teks", 1], ["kosakata", 2], ["teks", 2], ["ejaan", 1],
]);
const hijaiyahOld = tag(HIJAIYAH.mc, [
  ["huruf", 1], ["huruf", 2], ["huruf", 2], ["huruf", 3], ["makhraj", 2], ["makhraj", 1], ["sifat", 1], ["sifat", 1], ["harakat", 2], ["harakat", 1], ["harakat", 1], ["harakat", 1],
]);

/** Soal selaras Buku PAI & Budi Pekerti Kemendikbud 2022 (Kelas 7 Bab I & VI, Kelas 8 Bab 1). Soal dibuat sendiri. */
const tajwidBuku: Q[] = [
  x("alif-lam", 1, "Alif lam syamsiyah dibaca ...", "Lam tidak dibaca dan melebur ke huruf sesudahnya", "Lam dibaca jelas", "Lam dibaca dengung", "Lam dibaca memantul"),
  x("alif-lam", 1, "Alif lam qamariyah dibaca ...", "Lam dibaca jelas dan tidak melebur", "Lam tidak dibaca", "Lam dilebur ke huruf sesudahnya", "Lam dibaca panjang 6 harakat"),
  x("alif-lam", 1, "Jumlah huruf syamsiyah dan huruf qamariyah masing-masing ialah ...", "14 huruf", "10 huruf", "17 huruf", "28 huruf"),
  x("alif-lam", 2, "Ciri alif lam syamsiyah pada tulisan Arab ialah huruf sesudah alif lam ...", "Bertasydid", "Bertanwin", "Bersukun", "Berharakat kasrah"),
  x("alif-lam", 2, "Kata اَلشَّمْسُ (asy-syamsu) termasuk alif lam ...", "Syamsiyah", "Qamariyah", "Mad", "Gunnah"),
  x("alif-lam", 2, "Kata اَلْقَمَرُ (al-qamaru) termasuk alif lam ...", "Qamariyah", "Syamsiyah", "Ikhfa", "Idgham"),
  x("alif-lam", 2, "Huruf berikut yang termasuk huruf syamsiyah ialah ...", "ش", "ب", "ج", "م"),
  x("alif-lam", 2, "Huruf berikut yang termasuk huruf qamariyah ialah ...", "ك", "ر", "س", "ن"),
  x("alif-lam", 3, "Kata اَلنَّاسُ dibaca \"an-nāsu\" karena alif lam bertemu huruf ...", "Nun (syamsiyah)", "Nun (qamariyah)", "Mim (qamariyah)", "Alif (syamsiyah)"),
  x("alif-lam", 3, "Kata اَلْحَمْدُ dibaca \"al-hamdu\" karena alif lam bertemu huruf ...", "Ha (qamariyah)", "Ha (syamsiyah)", "Dal (syamsiyah)", "Mim (syamsiyah)"),
  x("gunnah", 1, "Gunnah artinya ...", "Dengung", "Samar", "Pantulan", "Panjang"),
  x("gunnah", 2, "Huruf yang wajib dibaca dengan gunnah bila bertasydid ialah ...", "Nun dan mim", "Lam dan ra", "Ba dan ta", "Alif dan ya"),
  x("gunnah", 2, "Gunnah keluar dari ...", "Rongga hidung (khaisyum)", "Tenggorokan", "Bibir", "Ujung lidah"),
  x("gunnah", 2, "Lama membaca gunnah kira-kira ...", "2 harakat", "4 harakat", "6 harakat", "1 harakat"),
  x("gunnah", 3, "Kata إِنَّ dibaca dengan ...", "Gunnah pada nun bertasydid", "Qalqalah", "Mad wajib", "Tarqiq"),
  x("gunnah", 3, "Kata ثُمَّ dibaca dengan ...", "Gunnah pada mim bertasydid", "Izhar syafawi", "Mad asli", "Qalqalah kubra"),
  x("lamra", 1, "Tafkhim artinya dibaca ...", "Tebal", "Tipis", "Dengung", "Panjang"),
  x("lamra", 1, "Tarqiq artinya dibaca ...", "Tipis", "Tebal", "Dengung", "Pendek"),
  x("lamra", 2, "Lam jalalah dibaca tafkhim bila didahului harakat ...", "Fathah atau dhammah", "Kasrah", "Tanwin kasrah", "Sukun setelah kasrah"),
  x("lamra", 2, "Lam jalalah dibaca tarqiq bila didahului harakat ...", "Kasrah", "Fathah", "Dhammah", "Fathatain"),
  x("lamra", 2, "Lam jalalah pada سُبْحَانَ اللّٰهِ dibaca ...", "Tafkhim (tebal)", "Tarqiq (tipis)", "Dengung", "Memantul"),
  x("lamra", 2, "Huruf ra dibaca tafkhim bila berharakat ...", "Fathah atau dhammah", "Kasrah", "Kasratain", "Ya sukun"),
  x("lamra", 2, "Huruf ra dibaca tarqiq bila berharakat ...", "Kasrah", "Fathah", "Dhammah", "Fathatain"),
  x("lamra", 3, "Ra pada رِزْقًا dibaca ...", "Tarqiq karena berharakat kasrah", "Tafkhim karena berharakat fathah", "Tafkhim karena sukun", "Gunnah"),
  x("lamra", 3, "Ra pada قُرْبَةً (ra sukun didahului dhammah) dibaca ...", "Tafkhim", "Tarqiq", "Gunnah", "Ikhfa"),
];

const tajwidNew: Q[] = [
  x("nun", 1, "Huruf izhar halqi ialah ...", "ء ه ع ح غ خ", "ل ر", "ي ر م ل و ن", "ب"),
  x("nun", 1, "Huruf idgham bilaghunnah ialah ...", "ل ر", "ي ن م و", "ء ه", "ت ث"),
  x("nun", 2, "Nun sukun bertemu huruf ي (مَنْ يَقُولُ) dibaca ...", "Idgham bighunnah", "Izhar", "Iqlab", "Ikhfa"),
  x("nun", 2, "Tanwin bertemu huruf ل dibaca ...", "Idgham bilaghunnah", "Izhar", "Ikhfa", "Iqlab"),
  x("nun", 2, "Idgham bighunnah berarti memasukkan huruf disertai ...", "Dengung", "Tanpa dengung", "Tebal", "Panjang 6 harakat"),
  x("nun", 3, "Kata دُنْيَا dan بُنْيَان (nun sukun bertemu ya dalam satu kata) dibaca ...", "Izhar mutlak", "Idgham bighunnah", "Ikhfa", "Iqlab"),
  x("nun", 2, "Iqlab berarti ...", "Mengganti nun sukun/tanwin menjadi mim samar", "Memasukkan huruf ke huruf berikutnya", "Membaca jelas", "Memanjangkan bacaan"),
  x("nun", 2, "Ikhfa haqiqi dibaca dengan ciri ...", "Samar disertai dengung", "Jelas tanpa dengung", "Dimasukkan tanpa dengung", "Memantul"),
  x("nun", 2, "مِنْ كُلِّ dibaca dengan hukum ...", "Ikhfa haqiqi", "Izhar halqi", "Iqlab", "Idgham bighunnah"),
  x("nun", 2, "Nun dan mim yang bertasydid (نَّ، مَّ) wajib dibaca ...", "Dengung kira-kira 2 harakat", "Tipis tanpa dengung", "Memantul", "Panjang 6 harakat"),
  x("mim", 1, "Mim sukun bertemu huruf م dibaca ...", "Idgham mimi", "Ikhfa syafawi", "Izhar syafawi", "Iqlab"),
  x("mim", 2, "Mim sukun bertemu huruf selain م dan ب dibaca ...", "Izhar syafawi", "Ikhfa syafawi", "Idgham mimi", "Iqlab"),
  x("mim", 2, "هُمْ فِيهَا dibaca dengan hukum ...", "Izhar syafawi", "Ikhfa syafawi", "Idgham mimi", "Iqlab"),
  x("mim", 2, "Cara membaca ikhfa syafawi ialah ...", "Mim disamarkan dengan dengung", "Mim dibaca jelas", "Mim dimasukkan ke huruf berikutnya", "Mim diganti nun"),
  x("mad", 1, "Tiga huruf mad ialah alif, wau sukun setelah dhammah, dan ya sukun setelah ...", "Kasrah", "Fathah", "Dhammah", "Sukun"),
  x("mad", 2, "Mad wajib muttashil terjadi bila huruf mad bertemu hamzah dalam ...", "Satu kata", "Dua kata", "Awal ayat", "Akhir surah"),
  x("mad", 2, "Mad jaiz munfashil terjadi bila huruf mad bertemu hamzah dalam ...", "Dua kata", "Satu kata", "Satu huruf", "Awal surah"),
  x("mad", 2, "Panjang mad wajib muttashil ialah ... harakat", "4–5", "2", "6", "1"),
  x("mad", 3, "Mad 'aridh lissukun terjadi ketika ...", "Berhenti (waqaf) di akhir kata setelah huruf mad", "Mad bertemu hamzah dalam satu kata", "Mad bertemu tasydid", "Mad bertemu nun"),
  x("mad", 3, "Mad badal terjadi bila hamzah ... huruf mad (contoh: آمَنُوا)", "Mendahului", "Berada setelah", "Bertasydid", "Tidak ada"),
  x("mad", 3, "Mad lin terjadi pada wau/ya sukun yang didahului harakat ... ketika waqaf", "Fathah", "Kasrah", "Dhammah", "Sukun"),
  x("sifat", 2, "Lam pada lafzhul jalalah (اللَّه) dibaca tebal bila didahului ...", "Fathah atau dhammah", "Kasrah", "Sukun", "Tasydid"),
  x("sifat", 2, "Lam pada بِسْمِ اللَّهِ dibaca ...", "Tipis, karena didahului kasrah", "Tebal", "Memantul", "Berdengung"),
  x("sifat", 2, "Huruf ra (ر) dibaca tebal bila berharakat ...", "Fathah atau dhammah", "Kasrah asli", "Ya sukun", "Kasratain asli"),
  x("sifat", 2, "Huruf isti'la (tebal) ialah ...", "خ ص ض غ ط ق ظ", "ب ت ث", "ل م ن", "ء ه"),
  x("sifat", 2, "Qalqalah sughra terjadi pada huruf qalqalah yang ...", "Sukun asli di tengah kata", "Berhenti di akhir ayat", "Bertasydid", "Berharakat fathah"),
  x("sifat", 3, "Idgham mutamatsilain terjadi bila ...", "Dua huruf sama, huruf pertama sukun", "Dua huruf berbeda makhraj", "Dua huruf berbeda sifat", "Huruf bertemu hamzah"),
  x("makhraj", 1, "Huruf ء dan ه keluar dari ...", "Pangkal tenggorokan", "Ujung tenggorokan", "Tengah tenggorokan", "Lidah"),
  x("makhraj", 2, "Huruf ح dan ع keluar dari ...", "Tengah tenggorokan", "Pangkal tenggorokan", "Ujung tenggorokan", "Bibir"),
  x("makhraj", 2, "Huruf ج ش ي keluar dari ...", "Tengah lidah", "Ujung lidah", "Bibir", "Pangkal lidah"),
  x("makhraj", 2, "Huruf ل keluar dari ...", "Tepi lidah", "Bibir", "Tenggorokan", "Rongga hidung"),
  x("makhraj", 3, "Khaisyum (rongga hidung) adalah makhraj ...", "Ghunnah (dengung)", "Qalqalah", "Mad", "Tafkhim"),
  x("makhraj", 3, "Jumlah makhraj huruf menurut pendapat yang masyhur ialah ...", "17", "10", "29", "5"),
  x("umum", 1, "Berhenti sambil mengambil napas disebut ...", "Waqaf", "Saktah", "Idgham", "Ikhfa"),
  x("umum", 2, "Berhenti sejenak tanpa mengambil napas disebut ...", "Saktah", "Waqaf", "Ibtida'", "Qalqalah"),
  x("umum", 2, "Memulai bacaan setelah berhenti disebut ...", "Ibtida'", "Waqaf", "Washal", "Saktah"),
  x("umum", 1, "Tajwid secara bahasa berarti ...", "Memperbagus", "Memanjangkan", "Menyamarkan", "Menyingkat"),
  x("umum", 2, "Membaca Al-Qur'an dengan tajwid hukumnya ...", "Fardhu 'ain", "Sunnah", "Mubah", "Makruh"),
  x("umum", 2, "Membaca pelan dan jelas dengan memperhatikan tajwid disebut ...", "Tartil", "Hadr", "Tadwir", "Tahrif"),
];

const bindoNew: Q[] = [
  x("ejaan", 1, "Penulisan yang benar ialah ...", "ke pasar", "kepasar", "ke-pasar", "kE pasar"),
  x("ejaan", 2, "Kata depan 'di' ditulis serangkai pada kata ...", "dilempar", "di sekolah", "di rumah", "di atas"),
  x("ejaan", 1, "Penulisan kata ulang yang benar ialah ...", "anak-anak", "anak2", "anak anak", "anak - anak"),
  x("ejaan", 1, "Tanda koma dipakai untuk ...", "Memisahkan unsur dalam perincian", "Mengakhiri kalimat tanya", "Menandai kata seru", "Menutup paragraf"),
  x("ejaan", 2, "Tanda titik dua dipakai ...", "Sebelum perincian atau penjelasan", "Setelah kata seru", "Di akhir kalimat tanya", "Di antara kata ulang"),
  x("ejaan", 2, "Kata baku yang benar ialah ...", "Februari", "Pebruari", "Februarie", "Febuari"),
  x("ejaan", 2, "Kata baku yang benar ialah ...", "silakan", "silahkan", "sila kan", "selakan"),
  x("ejaan", 2, "Kata baku yang benar ialah ...", "izin", "ijin", "ijjin", "izzin"),
  x("ejaan", 2, "Kata baku yang benar ialah ...", "jadwal", "jadual", "jadwall", "jaddwal"),
  x("ejaan", 3, "Kata baku yang benar ialah ...", "sekadar", "sekedar", "se kadar", "sekadarr"),
  x("morfologi", 1, "me- + baca menjadi ...", "membaca", "mebaca", "menbaca", "mengbaca"),
  x("morfologi", 2, "ber- + ajar menjadi ...", "belajar", "berajar", "bejar", "bearjar"),
  x("morfologi", 2, "me- + kirim menjadi ...", "mengirim", "mekirim", "menkirim", "memkirim"),
  x("morfologi", 2, "me- + ganti menjadi ...", "mengganti", "meganti", "menganti", "memganti"),
  x("morfologi", 3, "Bentuk baku yang benar ialah ...", "mengubah", "merubah", "mengobah", "meubah"),
  x("kalimat", 1, "Unsur wajib dalam kalimat ialah ...", "Subjek dan predikat", "Objek dan keterangan", "Pelengkap", "Keterangan waktu"),
  x("kalimat", 1, "Pada \"Adik membaca buku di perpustakaan.\", predikatnya adalah ...", "membaca", "Adik", "buku", "di perpustakaan"),
  x("kalimat", 1, "Pada \"Adik membaca buku di perpustakaan.\", objeknya adalah ...", "buku", "Adik", "membaca", "di perpustakaan"),
  x("kalimat", 2, "Pada \"Adik membaca buku di perpustakaan.\", \"di perpustakaan\" berfungsi sebagai ...", "Keterangan tempat", "Objek", "Subjek", "Pelengkap"),
  x("kalimat", 1, "Kata dan, atau, tetapi termasuk kata ...", "Penghubung (konjungsi)", "Depan (preposisi)", "Seru (interjeksi)", "Bilangan"),
  x("kalimat", 2, "Kata wah, aduh, hore termasuk kata ...", "Seru (interjeksi)", "Penghubung", "Bilangan", "Ganti"),
  x("kalimat", 2, "Kalimat majemuk setara dihubungkan dengan kata ...", "dan, atau, tetapi", "karena, jika", "ketika, sebelum", "agar, supaya"),
  x("kalimat", 3, "\"Ketika hujan turun, kami masuk kelas.\" adalah kalimat majemuk ...", "Bertingkat", "Setara", "Tunggal", "Rapatan"),
  x("kalimat", 2, "Kalimat yang predikatnya berawalan di- adalah kalimat ...", "Pasif", "Aktif", "Perintah", "Tanya"),
  x("kalimat", 3, "Kalimat efektif ialah ...", "Para siswa berdoa bersama.", "Para siswa-siswa berdoa bersama.", "Banyak para siswa berdoa bersama.", "Adapun para siswa-siswa berdoa."),
  x("majas", 1, "\"Ibu adalah matahari dalam keluarga kami.\" termasuk majas ...", "Metafora", "Simile", "Personifikasi", "Hiperbola"),
  x("majas", 2, "\"Sudah sepuluh kali kukatakan, sampai mulutku berbusa.\" majas ...", "Hiperbola", "Litotes", "Ironi", "Alegori"),
  x("majas", 2, "\"Wah, rajin sekali kamu, baru jam sepuluh bangun tidur!\" majas ...", "Ironi", "Simile", "Litotes", "Eufemisme"),
  x("majas", 2, "Majas yang menghaluskan kata kasar disebut ...", "Eufemisme", "Hiperbola", "Sinisme", "Antitesis"),
  x("majas", 3, "\"Silakan mampir ke gubuk kami yang sederhana.\" majas ...", "Litotes", "Hiperbola", "Metonimia", "Antiklimaks"),
  x("kosakata", 1, "Antonim kata \"rajin\" ialah ...", "Malas", "Giat", "Tekun", "Ulet"),
  x("kosakata", 2, "Sinonim kata \"cermat\" ialah ...", "Teliti", "Ceroboh", "Lalai", "Sembrono"),
  x("kosakata", 1, "Arti ungkapan \"panjang tangan\" ialah ...", "Suka mencuri", "Tangannya panjang", "Suka menolong", "Kuat"),
  x("kosakata", 2, "\"Tong kosong nyaring bunyinya\" bermakna ...", "Orang yang kurang ilmu banyak bicara", "Tong air kosong", "Orang pelit", "Orang kaya yang sombong"),
  x("kosakata", 3, "\"Air tenang menghanyutkan\" bermakna ...", "Orang pendiam belum tentu tidak berbahaya", "Air sungai yang deras", "Orang kaya raya", "Orang sabar selalu kalah"),
  x("kosakata", 3, "\"Sekali merengkuh dayung, dua tiga pulau terlampaui\" bermakna ...", "Sekali kerja beberapa tujuan tercapai", "Pelaut yang ulung", "Perahu yang besar", "Pulau yang indah"),
  x("kosakata", 2, "Kata serapan dari bahasa Arab ialah ...", "ilmu", "sepatu", "gereja", "meja"),
  x("kosakata", 3, "Kata \"sepatu\" berasal dari bahasa ...", "Portugis", "Arab", "Inggris", "Sanskerta"),
  x("prosa", 1, "Latar dalam cerita meliputi ...", "Tempat, waktu, dan suasana", "Tokoh dan watak", "Tema dan amanat", "Sudut pandang"),
  x("prosa", 1, "Pengarang memakai kata \"aku\" berarti sudut pandang orang ...", "Pertama", "Ketiga", "Kedua", "Kelima"),
  x("prosa", 1, "Pesan moral yang ingin disampaikan pengarang disebut ...", "Amanat", "Tema", "Latar", "Alur"),
  x("prosa", 2, "Urutan alur: pengenalan, munculnya konflik, klimaks, ..., penyelesaian", "Antiklimaks", "Eksposisi", "Orientasi", "Reorientasi"),
  x("prosa", 2, "Unsur ekstrinsik cerpen ialah ...", "Latar belakang pengarang dan nilai budaya", "Tema", "Tokoh", "Alur"),
  x("prosa", 3, "Watak tokoh yang digambarkan lewat tindakan dan dialognya disebut penokohan ...", "Dramatik", "Analitik", "Eksplisit", "Naratif"),
  x("paragraf", 1, "Kalimat utama berisi ...", "Gagasan pokok", "Contoh", "Rincian", "Pertanyaan"),
  x("paragraf", 2, "Paragraf yang kalimat utamanya di akhir disebut ...", "Induktif", "Deduktif", "Campuran", "Naratif"),
  x("paragraf", 1, "Paragraf yang menggambarkan objek secara rinci disebut ...", "Deskripsi", "Eksposisi", "Argumentasi", "Persuasi"),
  x("paragraf", 2, "Kata penghubung antarkalimat yang menyatakan pertentangan ialah ...", "Namun", "Oleh karena itu", "Selain itu", "Jadi"),
  x("puisi", 1, "Pantun memiliki rima akhir ...", "a-b-a-b", "a-a-a-a", "a-b-b-c", "c-c-d-d"),
  x("puisi", 2, "Syair memiliki rima akhir ...", "a-a-a-a", "a-b-a-b", "a-b-b-a", "bebas"),
  x("puisi", 1, "Pilihan kata dalam puisi disebut ...", "Diksi", "Rima", "Tipografi", "Imaji"),
  x("puisi", 1, "Persamaan bunyi di akhir baris puisi disebut ...", "Rima", "Diksi", "Larik", "Bait"),
  x("puisi", 3, "Gurindam terdiri atas ... baris dalam satu bait", "2", "4", "6", "8"),
  x("teks", 1, "Teks berita memuat unsur ...", "Apa, siapa, kapan, di mana, mengapa, bagaimana", "Rima dan bait", "Alur dan tokoh", "Pantun"),
  x("teks", 1, "Struktur teks prosedur: tujuan, ..., langkah-langkah", "Alat dan bahan", "Komplikasi", "Tesis", "Resolusi"),
  x("teks", 1, "Kalimat fakta dapat ...", "Dibuktikan kebenarannya", "Berisi perasaan pribadi", "Tidak bisa diuji", "Selalu salah"),
  x("teks", 1, "Teks biografi berisi ...", "Riwayat hidup seseorang", "Langkah membuat sesuatu", "Cerita khayal", "Ajakan membeli"),
  x("teks", 2, "Struktur teks eksposisi: tesis, argumentasi, ...", "Penegasan ulang", "Orientasi", "Komplikasi", "Resolusi"),
  x("teks", 2, "Teks laporan hasil observasi berisi ...", "Informasi umum dan bagian objek berdasarkan pengamatan", "Cerita khayal", "Ajakan membeli", "Pendapat pribadi semata"),
  x("teks", 2, "Teks yang mengulas kelebihan dan kekurangan suatu karya disebut ...", "Resensi", "Eksposisi", "Prosedur", "Biografi"),
  x("teks", 1, "Teks yang mengajak pembaca melakukan sesuatu ialah teks ...", "Persuasi", "Deskripsi", "Prosedur", "Laporan"),
];

const hijaiyahNew: Q[] = [
  x("huruf", 1, "Huruf hijaiyah pertama ialah ...", "ا", "ب", "ت", "ث"),
  x("huruf", 1, "Huruf hijaiyah terakhir ialah ...", "ي", "و", "ه", "ن"),
  x("huruf", 2, "Huruf yang bertitik dua di atas ialah ...", "ت ق", "ث ش", "ب ن", "ج خ"),
  x("huruf", 2, "Huruf yang bertitik dua di bawah ialah ...", "ي", "ت", "ب", "ن"),
  x("huruf", 2, "Huruf yang tidak bertitik ialah ...", "ر د ح", "ب ت ث", "ج خ ش", "ز ذ ف"),
  x("huruf", 2, "Huruf ز berbeda dari ر karena ...", "Bertitik satu di atas", "Bertitik di bawah", "Lebih panjang", "Berdengung"),
  x("huruf", 2, "Huruf ف dan ق dibedakan oleh ...", "Jumlah titik (satu dan dua)", "Harakatnya", "Panjangnya", "Tidak berbeda"),
  x("sifat", 2, "Huruf ض dibaca ...", "Tebal", "Tipis", "Berdengung", "Memantul"),
  x("sifat", 3, "Huruf ظ dan ذ dibedakan oleh ...", "Ketebalan bunyi", "Jumlah titik", "Panjangnya", "Tidak berbeda"),
  x("makhraj", 2, "Huruf ف و ب م keluar dari ...", "Bibir", "Tenggorokan", "Lidah", "Rongga hidung"),
  x("makhraj", 3, "Huruf ت د ط keluar dari ...", "Ujung lidah dengan pangkal gigi seri atas", "Tenggorokan", "Bibir", "Rongga mulut"),
  x("makhraj", 2, "Huruf ك keluar dari ...", "Pangkal lidah", "Ujung lidah", "Bibir", "Tenggorokan"),
  x("harakat", 1, "Sukun artinya ...", "Mati (tanpa bunyi vokal)", "Berbunyi a", "Berbunyi i", "Berbunyi u"),
  x("harakat", 1, "Tanwin ada tiga: fathatain, kasratain, dan ...", "Dhammatain", "Sukun", "Tasydid", "Mad"),
  x("harakat", 1, "Tasydid membuat huruf dibaca ...", "Rangkap (dua kali)", "Tiga kali", "Tidak berubah", "Hilang"),
  x("harakat", 1, "كَتَبَ dibaca ...", "kataba", "kitaba", "kutaba", "katibu"),
  x("harakat", 2, "كُتِبَ dibaca ...", "kutiba", "kataba", "kitaba", "kutaba"),
  x("harakat", 1, "بِسْمِ dibaca ...", "bismi", "basmi", "busmi", "bisma"),
];

const quranMc: Q[] = [
  x("umum", 1, "Jumlah juz dalam Al-Qur'an ialah ...", "30", "20", "40", "114"),
  x("umum", 1, "Jumlah surah dalam Al-Qur'an ialah ...", "114", "30", "99", "100"),
  x("umum", 1, "Surah pertama dalam mushaf ialah ...", "Al-Fatihah", "Al-Baqarah", "An-Nas", "Al-Ikhlas"),
  x("umum", 1, "Surah terakhir dalam mushaf ialah ...", "An-Nas", "Al-Falaq", "Al-Ikhlas", "Al-Lahab"),
  x("umum", 1, "Surah terpanjang dalam Al-Qur'an ialah ...", "Al-Baqarah", "Ali 'Imran", "An-Nisa'", "Al-Ma'idah"),
  x("umum", 2, "Surah terpendek dalam Al-Qur'an ialah ...", "Al-Kautsar", "Al-Ikhlas", "Al-Falaq", "An-Nas"),
  x("umum", 1, "Ayat Kursi terdapat dalam surah ...", "Al-Baqarah", "Ali 'Imran", "An-Nisa'", "Yasin"),
  x("surah", 1, "Jumlah ayat surah Al-Fatihah ialah ...", "7", "6", "5", "8"),
  x("surah", 1, "Jumlah ayat surah Al-Ikhlas ialah ...", "4", "3", "5", "6"),
  x("surah", 1, "Jumlah ayat surah Al-Kautsar ialah ...", "3", "4", "5", "6"),
  x("surah", 2, "Jumlah ayat surah An-Nas ialah ...", "6", "5", "7", "4"),
  x("surah", 2, "Jumlah ayat surah Al-Falaq ialah ...", "5", "4", "6", "3"),
  x("surah", 2, "Jumlah ayat surah Al-Baqarah ialah ...", "286", "200", "176", "100"),
  x("surah", 3, "Jumlah ayat surah Al-Mulk ialah ...", "30", "40", "20", "50"),
  x("surah", 2, "Surah yang turun sebelum hijrah disebut ...", "Makkiyah", "Madaniyyah", "Juz'iyyah", "Qira'ah"),
  x("wahyu", 1, "Al-Qur'an diturunkan kepada Nabi ...", "Muhammad ﷺ", "Isa", "Musa", "Ibrahim"),
  x("wahyu", 1, "Malaikat penyampai wahyu ialah ...", "Jibril", "Mikail", "Israfil", "Izrail"),
  x("wahyu", 1, "Wahyu pertama turun di ...", "Gua Hira", "Gua Tsur", "Masjid Nabawi", "Madinah"),
  x("wahyu", 1, "Wahyu pertama ialah surah ...", "Al-'Alaq ayat 1–5", "Al-Fatihah", "Al-Muddatstsir", "Al-Baqarah"),
  x("wahyu", 2, "Al-Qur'an diturunkan secara berangsur-angsur selama kurang lebih ...", "23 tahun", "10 tahun", "40 tahun", "7 tahun"),
  x("wahyu", 3, "Al-Qur'an pertama kali dikumpulkan dalam satu mushaf pada masa khalifah ...", "Abu Bakar", "Umar", "Utsman", "Ali"),
  x("wahyu", 3, "Penyeragaman mushaf (Mushaf Utsmani) dilakukan pada masa khalifah ...", "Utsman bin 'Affan", "Abu Bakar", "Umar", "Ali"),
  x("adab", 1, "Sebelum membaca Al-Qur'an dianjurkan membaca ...", "Ta'awudz", "Hamdalah saja", "Amin", "Takbir"),
  x("adab", 1, "Mengulang hafalan agar tidak lupa disebut ...", "Muraja'ah", "Tilawah", "Tafsir", "Tarjamah"),
  x("adab", 2, "Menambah hafalan baru disebut ...", "Ziyadah", "Muraja'ah", "Tahsin", "Tafsir"),
  x("adab", 1, "Orang yang hafal Al-Qur'an disebut ...", "Hafizh", "Qari'", "Mufassir", "Muhaddits"),
  x("adab", 1, "Memperbaiki bacaan Al-Qur'an disebut ...", "Tahsin", "Tahfizh", "Tafsir", "Tarjamah"),
  x("adab", 2, "Belajar Al-Qur'an langsung dari guru dengan bertatap muka disebut ...", "Talaqqi", "Tilawah", "Tarjamah", "Taklif"),
  x("adab", 1, "Halaqoh berarti ...", "Lingkaran majelis belajar", "Nama sebuah surah", "Hukum tajwid", "Jenis mushaf"),
  x("adab", 2, "Sebaik-baik kalian ialah yang ...", "Belajar Al-Qur'an dan mengajarkannya", "Paling kaya", "Paling cepat membaca", "Paling keras suaranya"),
];

const pairCards = (pairs: Pair[]): Card[] => pairs.map((p, i) => ({ t: "umum", f: p[0], b: p[1], d: (i % 3 + 1) as Diff }));

export const SUBJECT_LIST: GameSubject[] = [
  {
    id: "tajwid", label: "Tajwid & Tahsin", emoji: "📖", gradient: "from-emerald-500 to-teal-600",
    topics: [{ id: "alif-lam", label: "Alif lam syamsiyah & qamariyah (Kelas 7 Bab I)" }, { id: "gunnah", label: "Gunnah (Kelas 7 Bab VI)" }, { id: "lamra", label: "Lam jalalah & ra: tafkhim–tarqiq (Kelas 8 Bab 1)" }, { id: "nun", label: "Nun sukun & tanwin" }, { id: "mim", label: "Mim sukun" }, { id: "mad", label: "Hukum mad" }, { id: "sifat", label: "Sifat huruf, tebal & tipis" }, { id: "makhraj", label: "Makhraj huruf" }, { id: "umum", label: "Waqaf & umum" }],
    mc: [...tajwidOld, ...tajwidNew, ...tajwidBuku], pairs: TAJWID.pairs, sorts: TAJWID.sorts, scrambles: TAJWID.scrambles,
    cards: pairCards(TAJWID.pairs), words: TAJWID.scrambles.map((w) => ({ ...w, t: "umum" })),
  },
  {
    id: "bindo", label: "Bahasa Indonesia", emoji: "✍️", gradient: "from-sky-500 to-indigo-600",
    topics: [...BAB_TOPICS, ...VOCAB_TOPICS.map((v) => ({ id: v.id, label: `Kosakata · ${v.label}` })), { id: "ejaan", label: "Ejaan & tanda baca" }, { id: "morfologi", label: "Imbuhan" }, { id: "kalimat", label: "Kalimat & jenis kata" }, { id: "kosakata", label: "Kosakata & peribahasa" }, { id: "majas", label: "Majas" }, { id: "prosa", label: "Cerpen & unsur intrinsik" }, { id: "puisi", label: "Puisi & pantun" }, { id: "paragraf", label: "Paragraf" }, { id: "teks", label: "Jenis teks" }],
    mc: [...bindoOld, ...bindoNew, ...BAB_QUESTIONS, ...vocabQuestions()], pairs: BINDO.pairs, sorts: BINDO.sorts, scrambles: BINDO.scrambles,
    cards: CARDS, words: [...vocabWords(), ...BINDO.scrambles.filter((w) => /^[A-Z]{4,8}$/.test(w.word)).map((w) => ({ ...w, t: "istilah" }))],
  },
  {
    id: "hijaiyah", label: "Hijaiyah & Makhraj", emoji: "🕌", gradient: "from-amber-500 to-orange-600",
    topics: [{ id: "huruf", label: "Bentuk & titik huruf" }, { id: "harakat", label: "Harakat & tanda baca" }, { id: "makhraj", label: "Makhraj" }, { id: "sifat", label: "Sifat huruf" }],
    mc: [...hijaiyahOld, ...hijaiyahNew], pairs: HIJAIYAH.pairs, sorts: HIJAIYAH.sorts, scrambles: HIJAIYAH.scrambles,
    cards: pairCards(HIJAIYAH.pairs), words: HIJAIYAH.scrambles.map((w) => ({ ...w, t: "umum" })),
  },
  {
    id: "quran", label: "Halaqoh Qur'an", emoji: "🌙", gradient: "from-violet-500 to-fuchsia-600",
    topics: [{ id: "umum", label: "Pengenalan Al-Qur'an" }, { id: "surah", label: "Surah & jumlah ayat" }, { id: "wahyu", label: "Sejarah wahyu" }, { id: "adab", label: "Istilah & adab halaqoh" }],
    mc: quranMc,
    pairs: [["Al-Fatihah", "7 ayat"], ["Al-Ikhlas", "4 ayat"], ["Al-Falaq", "5 ayat"], ["An-Nas", "6 ayat"], ["Al-Kautsar", "3 ayat"], ["Al-Baqarah", "286 ayat"], ["Al-Mulk", "30 ayat"],
      ["Gua Hira", "Tempat wahyu pertama"], ["Jibril", "Penyampai wahyu"], ["Ziyadah", "Menambah hafalan baru"], ["Muraja'ah", "Mengulang hafalan"], ["Tahsin", "Memperbaiki bacaan"]],
    sorts: [{ title: "Makkiyah atau Madaniyyah?", categories: ["Makkiyah", "Madaniyyah"], items: [
      ["Al-An'am", 0], ["Al-A'raf", 0], ["Yunus", 0], ["Hud", 0], ["Yusuf", 0], ["Ibrahim", 0], ["Al-Isra'", 0], ["Al-Kahf", 0], ["Maryam", 0], ["Thaha", 0],
      ["Al-Baqarah", 1], ["Ali 'Imran", 1], ["An-Nisa'", 1], ["Al-Ma'idah", 1], ["Al-Anfal", 1], ["At-Taubah", 1], ["An-Nur", 1], ["Al-Ahzab", 1], ["Muhammad", 1], ["Al-Hujurat", 1],
    ] }],
    cards: [], words: [],
    scrambles: [{ word: "MURAJAAH", hint: "Mengulang hafalan" }, { word: "TAHFIDZ", hint: "Menghafal Al-Qur'an" }, { word: "TAHSIN", hint: "Memperbaiki bacaan" }, { word: "TALAQQI", hint: "Belajar langsung dari guru" },
      { word: "HALAQOH", hint: "Majelis belajar melingkar" }, { word: "MUSHAF", hint: "Kumpulan lembaran Al-Qur'an" }, { word: "FATIHAH", hint: "Pembuka Al-Qur'an" }, { word: "ZIYADAH", hint: "Menambah hafalan baru" },
      { word: "TARTIL", hint: "Membaca pelan dan jelas" }, { word: "KAUTSAR", hint: "Surah terpendek" }],
  },
];

// Halaqoh Qur'an: kartu & kata dilengkapi setelah daftar dibuat
const quran = SUBJECT_LIST.find((x) => x.id === "quran")!;
quran.cards = pairCards(quran.pairs);
quran.words = quran.scrambles.map((w) => ({ ...w, t: "umum" }));

export const bySubject = (id: string) => SUBJECT_LIST.find((s) => s.id === id) ?? SUBJECT_LIST[0];

/** Soal yang cocok dengan materi & tingkat; bila terlalu sedikit, dilonggarkan agar game tetap bisa jalan. */
export function poolFor(s: GameSubject, topic: string, diff: number, min = 6): { pool: Q[]; relaxed: boolean } {
  const byTopic = topic === "all" ? s.mc : s.mc.filter((q) => q.t === topic);
  const exact = diff === 0 ? byTopic : byTopic.filter((q) => q.d === diff);
  if (exact.length >= min) return { pool: exact, relaxed: false };
  if (byTopic.length >= min) return { pool: byTopic, relaxed: true };
  return { pool: s.mc, relaxed: true };
}
