// Materi tambahan (penjelasan lebih rinci + banyak contoh bacaan) untuk tiap pelajaran.
// Bagian ini ditempelkan di akhir tiap bab oleh `withExtra()` di index.ts.
// Seluruh teks ditulis ulang sebagai bahan ajar; contoh bacaan diambil dari kata/ayat Al-Qur'an yang umum dikenal.
import type { Block, Section } from "./content";

const ex = (title: string, rows: [string, string][]): Block => ({ t: "contoh", title, rows });
const p = (text: string): Block => ({ t: "p", text });
const box = (kind: "tip" | "warn" | "key", title: string, text: string): Block => ({ t: "box", kind, title, text });
const list = (items: string[], ordered = false): Block => ({ t: "list", items, ordered });

export const EXTRA: Record<string, Section[]> = {
  /* ===================== I ===================== */
  p1: [
    {
      id: "x-contoh-awal",
      title: "5. Contoh Bacaan: Isti'adzah, Basmalah, dan Awal Surat",
      blocks: [
        p("Berlatihlah dengan urutan: baca pelan per bagian, ulangi, lalu sambungkan. Setiap kali mengulang, perhatikan huruf yang jatuh di tiap batas bagian."),
        ex("Latihan urutan membaca di awal surat", [
          ["أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ", "Isti'adzah: dibaca sekali di awal bacaan"],
          ["بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ", "Basmalah: pembuka tiap surat (kecuali At-Taubah)"],
          ["الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ", "Awal Al-Fatihah setelah basmalah"],
          ["الم", "Awal Al-Baqarah: dibaca per huruf (alif lam mim)"],
          ["قُلْ هُوَ اللَّهُ أَحَدٌ", "Awal Al-Ikhlas setelah basmalah"],
          ["بَرَاءَةٌ مِنَ اللَّهِ وَرَسُولِهِ", "Awal At-Taubah: tanpa basmalah"],
        ]),
        ex("Contoh pasangan akhir surat dan awal surat berikutnya", [
          ["وَلَا الضَّالِّينَ ◂ الم", "Akhir Al-Fatihah ke awal Al-Baqarah"],
          ["وَتَوَاصَوْا بِالصَّبْرِ ◂ وَيْلٌ لِّكُلِّ هُمَزَةٍ", "Akhir Al-'Ashr ke awal Al-Humazah"],
          ["وَلِيَ دِينِ ◂ إِذَا جَاءَ نَصْرُ اللَّهِ وَالْفَتْحُ", "Akhir Al-Kafirun ke awal An-Nashr"],
          ["حَبْلٌ مِّن مَّسَدٍ ◂ قُلْ هُوَ اللَّهُ أَحَدٌ", "Akhir Al-Lahab ke awal Al-Ikhlas"],
          ["كُفُوًا أَحَدٌ ◂ قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ", "Akhir Al-Ikhlas ke awal Al-Falaq"],
          ["إِنَّ اللَّهَ بِكُلِّ شَيْءٍ عَلِيمٌ ◂ بَرَاءَةٌ مِنَ اللَّهِ", "Akhir Al-Anfal ke awal At-Taubah: tanpa basmalah"],
        ]),
        box("tip", "Cara berlatih yang efektif", "1) Baca tiap bagian dengan jelas. 2) Rekam suara sendiri dan dengarkan. 3) Mintalah guru menyimak. Satu pasang surat yang dibaca benar lebih bermanfaat daripada sepuluh pasang yang asal-asalan."),
      ],
    },
    {
      id: "x-ritme-rinci",
      title: "6. Memilih Ritme Bacaan Sesuai Keadaan",
      blocks: [
        { t: "table", head: ["Tingkatan", "Ciri bacaan", "Cocok untuk"], rows: [
          ["Tahqiq", "Sangat pelan, setiap huruf dan hukum dijelaskan penuh", "Latihan makhraj, belajar dari awal, mengajar"],
          ["Tartil", "Pelan dan tenang, hukum tajwid terjaga", "Bacaan sehari-hari dan belajar; paling dianjurkan"],
          ["Tadwir", "Sedang, tengah-tengah antara tartil dan hadr", "Bacaan dalam salat jahr, bacaan yang sudah lancar"],
          ["Hadr", "Cepat, tetap menjaga hukum tajwid", "Mengulang hafalan, hanya bagi yang sudah mahir"],
        ] },
        ex("Contoh yang sama dibaca dengan ritme berbeda (panjang mad sama-sama dijaga)", [
          ["إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ", "Tahqiq: tiap kata dipisah jelas"],
          ["فَصَلِّ لِرَبِّكَ وَانْحَرْ", "Tartil: tenang, tasydid dan dengung terjaga"],
          ["إِنَّ شَانِئَكَ هُوَ الْأَبْتَرُ", "Tadwir: lebih mengalir, tetap rapi"],
        ]),
        box("warn", "Cepat boleh, asal-asalan tidak", "Dalam hadr pun huruf tidak boleh hilang, mad tidak boleh dipotong, dan dengung tidak boleh dihilangkan."),
      ],
    },
  ],

  /* ===================== II ===================== */
  p2: [
    {
      id: "x-contoh-makhraj",
      title: "7. Contoh Bacaan Tiap Makhraj",
      blocks: [
        p("Setiap kelompok contoh berikut dipilih agar huruf makhraj yang dilatih benar-benar muncul. Baca perlahan, dengarkan di mana suara tertahan."),
        ex("Al-Jauf (rongga mulut): mad pada alif, wau, ya", [
          ["قَالَ", "Alif mad setelah fathah"],
          ["يَقُولُ", "Wau mad setelah dhammah"],
          ["قِيلَ", "Ya mad setelah kasrah"],
          ["نُوحِيهَا", "Wau mad dan ya mad dalam satu kata"],
        ]),
        ex("Al-Halq: pangkal tenggorokan (ء ه)", [
          ["أَهْلُ", "Hamzah dan ha berdekatan"],
          ["الْهُدَى", "Ha di awal kata"],
          ["أَهْدِنَا", "Hamzah, lalu ha"],
          ["ءَامَنَ", "Hamzah di awal kata"],
        ]),
        ex("Al-Halq: tengah tenggorokan (ع ح)", [
          ["عَلِيمٌ", "Ain di awal kata"],
          ["الْحَمْدُ", "Ha di awal kata"],
          ["حَكِيمٌ", "Ha kecil, bukan ha (ه)"],
          ["أَعْمَالٌ", "Ain di tengah kata"],
        ]),
        ex("Al-Halq: ujung tenggorokan (غ خ)", [
          ["غَفُورٌ", "Ghain di awal kata"],
          ["خَالِدُونَ", "Kha di awal kata"],
          ["الْمَغْضُوبِ", "Ghain, dhad, dan wau mad"],
          ["خَبِيرٌ", "Kha dan ya mad"],
        ]),
        ex("Al-Lisan: pangkal lidah (ق ك)", [
          ["قُلْ", "Qaf: pangkal lidah paling belakang"],
          ["الْقَارِعَةُ", "Qaf dan 'ain"],
          ["كِتَابٌ", "Kaf: sedikit lebih ke depan dari qaf"],
          ["الْمُلْكُ", "Kaf di akhir kata"],
        ]),
        ex("Al-Lisan: tengah lidah (ج ش ي) dan tepi lidah (ض)", [
          ["جَنَّةٌ", "Jim"],
          ["شَجَرَةٌ", "Syin dan jim"],
          ["يَوْمٌ", "Ya hidup, bukan ya mad"],
          ["الضَّالِّينَ", "Dhad: tepi lidah, tasydid, lalu lam"],
          ["ضَرَبَ", "Dhad di awal kata"],
        ]),
        ex("Al-Lisan: ujung lidah (ل ن ر ط د ت ص س ز ظ ذ ث)", [
          ["لَهُمْ", "Lam"],
          ["نَاسٌ", "Nun"],
          ["رَبِّ", "Ra"],
          ["طَيِّبٌ · دِينٌ · تَابَ", "Tha, dal, ta: ujung lidah dengan gigi seri atas"],
          ["صِرَاطٌ · سَمِيعٌ · زَيْتُونٌ", "Shad, sin, zay: desis dari ujung lidah dan gigi seri bawah"],
          ["ظَالِمٌ · ذَلِكَ · ثَوَابٌ", "Zha, dzal, tsa: ujung lidah keluar sedikit ke gigi seri atas"],
        ]),
        ex("Asy-Syafatain (dua bibir) dan Al-Khaisyum (pangkal hidung)", [
          ["فَتْحٌ · فِي", "Fa: bibir bawah dan ujung gigi seri atas"],
          ["وَلَدٌ · بَيْتٌ · مَاءٌ", "Wa, ba, mim: kedua bibir"],
          ["إِنَّ · ثُمَّ · أَنَّ", "Ghunnah (dengung) pada nun dan mim bertasydid"],
        ]),
      ],
    },
    {
      id: "x-pasangan",
      title: "8. Latihan Membedakan Huruf yang Mirip",
      blocks: [
        p("Banyak kesalahan baca muncul dari huruf-huruf yang bunyinya mirip. Bacalah pasangan berikut berselang-seling, dan mintalah guru menyimaknya."),
        ex("Pasangan huruf mirip dalam kata", [
          ["عَلِمَ ↔ أَلِمَ", "ع (tenggorokan tengah) dan ء (pangkal tenggorokan)"],
          ["تِين ↔ طِين", "ت tipis dan ط tebal"],
          ["سَارَ ↔ صَارَ", "س tipis dan ص tebal"],
          ["ذَلَّ ↔ ظَلَّ", "ذ tipis dan ظ tebal"],
          ["قَلْب ↔ كَلْب", "ق pangkal lidah paling belakang, ك lebih ke depan"],
          ["هَالَ ↔ حَالَ", "ه pangkal tenggorokan, ح tengah tenggorokan"],
        ]),
        box("tip", "Tes cepat", "Sebelum berlatih, tutup telinga sebentar dan ucapkan kedua huruf. Rasakan getaran dan posisi lidahnya. Ulangi tanpa menutup telinga."),
      ],
    },
  ],

  /* ===================== III ===================== */
  p3: [
    {
      id: "x-contoh-sifat",
      title: "5. Contoh Bacaan untuk Tiap Sifat",
      blocks: [
        ex("Sifat hams (nafas mengalir) dan jahr (nafas tertahan)", [
          ["الْحَمْدُ", "Ha (ح) bersifat hams"],
          ["شَهْرٌ", "Syin dan ha bersifat hams"],
          ["سَكَتَ", "Sin, kaf, ta semuanya hams"],
          ["رَبِّ", "Ra bersifat jahr: suara jelas"],
        ]),
        ex("Syiddah, tawassuth, dan rakhawah", [
          ["أَجِدُكَ · قَطَبْتَ", "Contoh huruf syiddah (suara tertahan)"],
          ["لِنْ · عُمَرْ", "Huruf tawassuth: antara tertahan dan mengalir"],
          ["الْحَمْدُ لِلَّهِ", "Ha, mim, lam, ha: berbagai tingkat"],
        ]),
        ex("Isti'la: tujuh huruf selalu tebal", [
          ["خَلَقَ", "Kha dan qaf tebal"],
          ["صَبَرُوا", "Shad tebal"],
          ["ضَرَبَ", "Dhad tebal"],
          ["غَفُورٌ", "Ghain tebal"],
          ["طَاعَةٌ", "Tha tebal"],
          ["قَالَ", "Qaf tebal; alif setelahnya ikut tebal"],
          ["ظَلَمُوا", "Zha tebal"],
        ]),
        ex("Pasangan tebal dan tipis (huruf sama-sama berdekatan makhrajnya)", [
          ["سِرَاطٌ ↔ صِرَاطٌ", "Sin tipis, shad tebal"],
          ["تَابَ ↔ طَابَ", "Ta tipis, tha tebal"],
          ["ذَلَّ ↔ ظَلَّ", "Dzal tipis, zha tebal"],
          ["دِينٌ ↔ ضِينٌ", "Dal tipis, dhad tebal"],
        ]),
        ex("Qalqalah: shughra (di tengah kata) dan kubra (saat waqaf)", [
          ["يَقْطَعُونَ", "Qalqalah shughra pada qaf sukun"],
          ["يَجْعَلُونَ", "Qalqalah shughra pada jim sukun"],
          ["أَقْرَبُ", "Qaf sukun di tengah kata"],
          ["الْفَلَقْ", "Qalqalah kubra saat berhenti pada qaf"],
          ["أَحَدْ", "Qalqalah kubra saat berhenti pada dal"],
          ["الْبُرُوجْ", "Qalqalah kubra saat berhenti pada jim"],
          ["مَسَدْ", "Qalqalah kubra saat berhenti pada dal"],
        ]),
        ex("Lin, ghunnah, shafir, tafasysyi, istithalah", [
          ["خَوْفٌ · بَيْتٍ · قُرَيْشٍ", "Lin: wau/ya sukun setelah fathah"],
          ["إِنَّ · ثُمَّ", "Ghunnah pada nun dan mim bertasydid"],
          ["صَبْرٌ · زَيْتُونٌ · سَبِيلٌ", "Shafir (desis) pada shad, zay, sin"],
          ["شَيْءٌ · شَهْرٌ", "Tafasysyi: desis syin menyebar"],
          ["الضَّالِّينَ", "Istithalah: dhad memanjang di tepi lidah"],
        ]),
        box("warn", "Jangan berlebihan", "Qalqalah cukup dipantulkan ringan. Tafkhim cukup membulatkan mulut, bukan memajukan bibir berlebihan."),
      ],
    },
  ],

  /* ===================== IV ===================== */
  p4: [
    {
      id: "x-nun-rinci",
      title: "9. Ringkasan Cara Menentukan Hukum Nun Sukun dan Tanwin",
      blocks: [
        p("Saat bertemu nun sukun atau tanwin, lihat huruf yang datang setelahnya. Tentukan hukum lewat tiga pertanyaan: apakah huruf itu halq, apakah termasuk ي ن م و ل ر, apakah ب, atau salah satu dari 15 huruf ikhfa."),
        { t: "table", head: ["Huruf sesudah nun sukun/tanwin", "Hukum", "Cara membaca"], rows: [
          ["ء ه ع ح غ خ", "Izhar halqi", "Jelas, tanpa dengung"],
          ["ي ن م و", "Idgham bighunnah", "Lebur ke huruf berikutnya dengan dengung"],
          ["ل ر", "Idgham bilaghunnah", "Lebur tanpa dengung"],
          ["ب", "Iqlab", "Nun/tanwin menjadi mim samar, dengung"],
          ["15 huruf sisanya (ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك)", "Ikhfa haqiqi", "Samar antara izhar dan idgham, dengung"],
        ] },
        box("key", "Satu kata", "Jika nun sukun dan huruf idgham ي ن م و berada dalam satu kata, hukumnya izhar (tidak diidghamkan), seperti الدُّنْيَا، بُنْيَانٌ، صِنْوَانٌ، قِنْوَانٌ."),
      ],
    },
    {
      id: "x-contoh-nun",
      title: "10. Contoh Bacaan untuk Tiap Hukum",
      blocks: [
        ex("Izhar halqi (nun sukun)", [
          ["مَنْ آمَنَ", "ء"],
          ["يَنْأَوْنَ", "ء dalam satu kata"],
          ["مِنْ هَادٍ", "ه"],
          ["أَنْهَارٌ", "ه dalam satu kata"],
          ["أَنْعَمْتَ", "ع dalam satu kata"],
          ["مِنْ عِلْمٍ", "ع"],
          ["مِنْ حَيْثُ", "ح"],
          ["مِنْ غِلٍّ", "غ"],
          ["مِنْ خَيْرٍ", "خ"],
        ]),
        ex("Izhar halqi (tanwin)", [
          ["كُلٌّ آمَنَ", "ء"],
          ["عَذَابٌ أَلِيمٌ", "ء"],
          ["عَزِيزٌ حَكِيمٌ", "ح"],
          ["قَوْلٌ مَعْرُوفٌ", "Bandingkan: tanwin sebelum م adalah idgham, bukan izhar"],
          ["غَفُورٌ حَلِيمٌ", "ح"],
        ]),
        ex("Idgham bighunnah (ي ن م و)", [
          ["مَنْ يَقُولُ", "ي"],
          ["مِنْ نَصِيرٍ", "ن"],
          ["مِنْ مَالٍ", "م"],
          ["مِنْ وَالٍ", "و"],
          ["يَوْمَئِذٍ يَصْدُرُ", "Tanwin + ي"],
          ["خَيْرًا يَرَهُ", "Tanwin + ي"],
          ["وُجُوهٌ يَوْمَئِذٍ نَّاعِمَةٌ", "Tanwin + ن"],
          ["إِمَامٍ مُّبِينٍ", "Tanwin + م"],
          ["هُدًى وَرَحْمَةً", "Tanwin + و"],
        ]),
        ex("Idgham bilaghunnah (ل ر)", [
          ["مِنْ لَدُنْهُ", "ل"],
          ["مِنْ رَبِّهِمْ", "ر"],
          ["مِنْ رَحْمَةٍ", "ر"],
          ["لَمْ يَكُنْ لَهُ", "ن sukun + ل"],
          ["غَفُورٌ رَحِيمٌ", "Tanwin + ر"],
          ["رَءُوفٌ رَحِيمٌ", "Tanwin + ر"],
          ["هُدًى لِلْمُتَّقِينَ", "Tanwin + ل"],
        ]),
        ex("Iqlab (ب)", [
          ["مِنْ بَعْدِ", "Nun sukun + ب"],
          ["أَنْبِئْهُمْ", "Dalam satu kata"],
          ["لَيُنْبَذَنَّ", "Dalam satu kata"],
          ["أَنْ بُورِكَ", "Nun sukun + ب"],
          ["سَمِيعٌ بَصِيرٌ", "Tanwin + ب"],
          ["عَلِيمٌ بِذَاتِ الصُّدُورِ", "Tanwin + ب"],
          ["جَزَاءً بِمَا", "Tanwin + ب"],
        ]),
        ex("Ikhfa haqiqi (15 huruf)", [
          ["أَنْتُمْ", "ت"],
          ["مَنْثُورًا", "ث"],
          ["مِنْ جُوعٍ", "ج"],
          ["أَنْدَادًا", "د"],
          ["أَنْذَرْتَهُمْ", "ذ"],
          ["أَنْزَلَ", "ز"],
          ["مِنْ سُلَالَةٍ", "س"],
          ["مَنْ شَاءَ", "ش"],
          ["مَنْصُورًا", "ص"],
          ["مَنْضُودٍ", "ض"],
          ["يَنْطِقُونَ", "ط"],
          ["يَنْظُرُونَ", "ظ"],
          ["مِنْ فَضْلِهِ", "ف"],
          ["مِنْ قَبْلُ", "ق"],
          ["مَنْ كَانَ", "ك"],
          ["جَنَّاتٍ تَجْرِي", "Tanwin + ت"],
          ["كَأْسًا دِهَاقًا", "Tanwin + د"],
          ["قَوْلًا سَدِيدًا", "Tanwin + س"],
          ["عَذَابًا شَدِيدًا", "Tanwin + ش"],
          ["نَفْسًا زَكِيَّةً", "Tanwin + ز"],
          ["ظِلًّا ظَلِيلًا", "Tanwin + ظ"],
          ["صَفًّا صَفًّا", "Tanwin + ص"],
          ["قَوْلًا ثَقِيلًا", "Tanwin + ث"],
        ]),
        ex("Nun dan mim bertasydid (ghunnah musyaddadah)", [
          ["إِنَّ", "Nun bertasydid"],
          ["ثُمَّ", "Mim bertasydid"],
          ["النَّاسِ", "Nun bertasydid setelah alif lam"],
          ["الْجَنَّةِ", "Nun bertasydid di tengah kata"],
          ["عَمَّ", "Mim bertasydid"],
          ["لَمَّا", "Mim bertasydid"],
        ]),
        box("tip", "Latihan baca cepat", "Pilih satu baris contoh, sebutkan hukumnya lebih dulu, baru baca. Mulailah dari izhar, lanjut ke ikhfa yang paling banyak ragamnya."),
      ],
    },
  ],

  /* ===================== V ===================== */
  p5: [
    {
      id: "x-mim-rinci",
      title: "5. Cara Menentukan Hukum Mim Sukun",
      blocks: [
        { t: "table", head: ["Huruf sesudah mim sukun", "Hukum", "Cara membaca"], rows: [
          ["ب", "Ikhfa syafawi", "Mim disamarkan, bibir hampir menutup, dengung ±2 ketukan"],
          ["م", "Idgham mimi (mutamatsilain)", "Lebur, bertasydid, dengung"],
          ["Selain ب dan م (26 huruf)", "Izhar syafawi", "Mim dibaca jelas, bibir menutup ringan"],
        ] },
        box("warn", "Hati-hati dengan و dan ف", "Mim sukun sebelum و atau ف sering dibaca samar karena posisi bibir berdekatan. Tutup bibir dengan jelas, jangan sampai mim hilang."),
      ],
    },
    {
      id: "x-contoh-mim",
      title: "6. Contoh Bacaan Mim Sukun",
      blocks: [
        ex("Ikhfa syafawi (mim sukun + ب)", [
          ["تَرْمِيهِمْ بِحِجَارَةٍ", "Ayat Al-Fil"],
          ["يَعْتَصِمْ بِاللَّهِ", "Mim sukun + ب"],
          ["وَهُمْ بِالْآخِرَةِ", "Mim sukun + ب"],
          ["أَمْ بِهِ جِنَّةٌ", "Mim sukun + ب"],
        ]),
        ex("Idgham mimi (mim sukun + م)", [
          ["لَهُمْ مَا", "Mim sukun + م"],
          ["أَمْ مَنْ أَسَّسَ", "Mim sukun + م"],
          ["كَمْ مِنْ فِئَةٍ", "Mim sukun + م"],
          ["عَلَيْهِمْ مَطَرًا", "Mim sukun + م"],
          ["لَكُمْ مَا", "Mim sukun + م"],
        ]),
        ex("Izhar syafawi (mim sukun + selain ب dan م)", [
          ["أَنْعَمْتَ عَلَيْهِمْ غَيْرِ", "Mim + غ (Al-Fatihah)"],
          ["لَكُمْ دِينُكُمْ", "Mim + د (Al-Kafirun)"],
          ["وَهُمْ فِيهَا خَالِدُونَ", "Mim + ف"],
          ["وَهُمْ فِي غَفْلَةٍ", "Mim + ف"],
          ["أَمْ حَسِبْتُمْ", "Mim + ح"],
          ["هُمْ لَا يُظْلَمُونَ", "Mim + ل"],
          ["أَلَمْ تَرَ", "Mim + ت"],
          ["عَلَيْهِمْ ءَأَنذَرْتَهُمْ", "Mim + ء"],
        ]),
      ],
    },
  ],

  /* ===================== VI ===================== */
  p6: [
    {
      id: "x-contoh-idgham",
      title: "4. Contoh Bacaan Idgham",
      blocks: [
        ex("Mutamatsilain (huruf sama)", [
          ["اذْهَب بِّكِتَابِي", "ب + ب"],
          ["اضْرِب بِّعَصَاكَ", "ب + ب"],
          ["فَمَا رَبِحَت تِّجَارَتُهُمْ", "ت + ت"],
          ["قُل لِّلَّذِينَ", "ل + ل"],
          ["وَقَد دَّخَلُوا", "د + د"],
        ]),
        ex("Mutajanisain (makhraj sama, sifat beda)", [
          ["قَد تَّبَيَّنَ", "د + ت"],
          ["أُجِيبَت دَّعْوَتُكُمَا", "ت + د"],
          ["وَدَّت طَّائِفَةٌ", "ت + ط"],
          ["قَالَت طَّائِفَةٌ", "ت + ط"],
          ["يَلْهَث ذَّٰلِكَ", "ث + ذ"],
          ["إِذ ظَّلَمْتُمْ", "ذ + ظ"],
        ]),
        ex("Mutaqaribain (makhraj/sifat berdekatan)", [
          ["قُل رَّبِّ", "ل + ر"],
          ["بَل رَّفَعَهُ اللَّهُ", "ل + ر"],
          ["أَلَمْ نَخْلُقكُّم", "ق + ك"],
        ]),
        ex("Idgham naqish (sebagian sifat masih terdengar)", [
          ["أَحَطتُ", "ط + ت"],
          ["بَسَطتَ", "ط + ت"],
          ["فَرَّطتُّم", "ط + ت"],
        ]),
        box("warn", "Cocokkan dengan buku", "Pembagian idgham mutamatsilain/mutajanisain/mutaqaribain, kamil/naqish, serta istilah shaghir dan kabir dapat berbeda antarbuku. Ikuti daftar dari buku rujukan guru."),
      ],
    },
  ],

  /* ===================== VII ===================== */
  p7: [
    {
      id: "x-mad-rinci",
      title: "5. Ringkasan Panjang Bacaan Mad",
      blocks: [
        { t: "table", head: ["Mad", "Sebab/ciri", "Panjang"], rows: [
          ["Thabi'i (ashli)", "Alif/wau/ya mad tanpa sebab sesudahnya", "2 harakat"],
          ["'Iwadh", "Tanwin fathah di akhir kata, waqaf", "2 harakat"],
          ["Shilah qashirah", "Ha dhamir antara dua huruf hidup", "2 harakat"],
          ["Thabi'i harfi", "Huruf ح ي ط ه ر pada awal surat", "2 harakat"],
          ["Badal", "Hamzah sebelum huruf mad", "2 harakat"],
          ["Wajib muttashil", "Huruf mad + hamzah dalam satu kata", "4–5 harakat"],
          ["Jaiz munfashil", "Huruf mad di akhir kata + hamzah di awal kata berikutnya", "2/4/5 harakat"],
          ["Shilah thawilah", "Ha dhamir + hamzah sesudahnya", "4–5 harakat"],
          ["'Aridh lis sukun", "Huruf mad + sukun sementara karena waqaf", "2/4/6 harakat"],
          ["Lin", "Wau/ya sukun setelah fathah + sukun karena waqaf", "2/4/6 harakat"],
          ["Lazim kalimi", "Huruf mad + sukun asli dalam satu kata", "6 harakat"],
          ["Lazim harfi", "Huruf mad pada nama huruf (mis. لام) + sukun asli", "6 harakat"],
        ] },
        { t: "svg", name: "panjang-mad", caption: "Ringkasan ketukan mad" },
        box("warn", "Cocokkan dengan buku", "Pilihan panjang mad jaiz munfashil dan shilah kubra (4 atau 5 harakat) mengikuti riwayat dan pegangan guru. Gunakan satu pilihan secara konsisten dalam satu bacaan."),
      ],
    },
    {
      id: "x-contoh-mad",
      title: "6. Contoh Bacaan Tiap Mad",
      blocks: [
        ex("Mad thabi'i (ashli): 2 harakat", [
          ["قَالَ", "Alif mad"],
          ["يَقُولُ", "Wau mad"],
          ["قِيلَ", "Ya mad"],
          ["نُوحِيهَا", "Wau mad dan ya mad"],
        ]),
        ex("Mad 'iwadh (hanya saat waqaf)", [
          ["عَلِيمًا حَكِيمًا", "Waqaf pada ـًا: dibaca ـَا (2 harakat)"],
          ["غَفُورًا رَحِيمًا", "Waqaf pada tanwin fathah"],
        ]),
        ex("Mad shilah qashirah dan thawilah", [
          ["لَهُ مَا فِي السَّمَاوَاتِ", "Shilah qashirah: ha dhamir antara dua huruf hidup"],
          ["إِنَّهُ هُوَ", "Shilah qashirah"],
          ["مَالَهُ أَخْلَدَهُ", "Shilah thawilah: ha dhamir + hamzah"],
          ["وَأَنَّهُ أَهْلَكَ", "Shilah thawilah"],
        ]),
        ex("Mad wajib muttashil (hamzah satu kata)", [
          ["جَاءَ", "Alif + hamzah"],
          ["السَّمَاءِ", "Alif + hamzah"],
          ["سُوءٍ", "Wau + hamzah"],
          ["جِيءَ", "Ya + hamzah"],
          ["شَاءَ", "Alif + hamzah"],
        ]),
        ex("Mad jaiz munfashil (hamzah di kata berikutnya)", [
          ["بِمَا أُنزِلَ", "Alif + hamzah (kata berikutnya)"],
          ["قُوا أَنفُسَكُمْ", "Wau + hamzah"],
          ["إِنَّا أَعْطَيْنَاكَ", "Alif + hamzah"],
          ["فِي أَنفُسِكُمْ", "Ya + hamzah"],
        ]),
        ex("Mad badal (hamzah mendahului huruf mad)", [
          ["آمَنُوا", "Hamzah + alif mad"],
          ["إِيمَانًا", "Hamzah + ya mad"],
          ["أُوتُوا", "Hamzah + wau mad"],
        ]),
        ex("Mad 'aridh lis sukun dan mad lin (saat waqaf)", [
          ["نَسْتَعِينُ", "'Aridh lis sukun: ya mad lalu waqaf"],
          ["الرَّحِيمِ", "'Aridh lis sukun"],
          ["الْعَالَمِينَ", "'Aridh lis sukun"],
          ["خَوْفٌ", "Lin: wau sukun setelah fathah"],
          ["قُرَيْشٍ", "Lin: ya sukun setelah fathah"],
          ["بَيْتٍ", "Lin"],
        ]),
        ex("Mad lazim kalimi (6 harakat)", [
          ["الضَّالِّينَ", "Mutsaqqal: alif mad + huruf bertasydid"],
          ["الْحَاقَّةُ", "Mutsaqqal"],
          ["الطَّامَّةُ", "Mutsaqqal"],
          ["الصَّاخَّةُ", "Mutsaqqal"],
          ["دَابَّةٌ", "Mutsaqqal"],
          ["آلْآنَ", "Mukhaffaf: ayat 51 dan 91 Surat Yunus"],
        ]),
        ex("Mad lazim harfi dan mad thabi'i harfi (awal surat)", [
          ["الم", "Lazim harfi mutsaqqal pada lam dan mim"],
          ["ن · ق · ص", "Lazim harfi mukhaffaf: 6 harakat pada huruf tengah"],
          ["حم", "Thabi'i harfi pada ح, lazim harfi pada ميم"],
          ["طه", "Thabi'i harfi pada ط dan ه"],
          ["يس", "Thabi'i harfi pada ي, lazim harfi pada س"],
        ]),
        box("tip", "Cara menandai mad", "Tandai dulu penyebab mad: hamzah, tasydid, sukun, atau waqaf. Setelah itu tentukan jenisnya, baru hitung ketukan."),
      ],
    },
  ],

  /* ===================== VIII ===================== */
  p8: [
    {
      id: "x-ra-rinci",
      title: "5. Tabel Penentu Hukum Ra",
      blocks: [
        { t: "table", head: ["Keadaan ra", "Hukum", "Contoh"], rows: [
          ["Berharakat fathah atau dhammah", "Tafkhim (tebal)", "رَبِّ · رُسُلٌ"],
          ["Berharakat kasrah", "Tarqiq (tipis)", "رِزْقًا · رِجَالٌ"],
          ["Sukun setelah fathah atau dhammah", "Tafkhim", "أَرْسَلَ · الْقُرْآنِ"],
          ["Sukun setelah kasrah asli, tanpa huruf isti'la sesudahnya", "Tarqiq", "فِرْعَوْنَ · مِرْيَةٍ"],
          ["Sukun setelah kasrah, diikuti isti'la dalam satu kata", "Tafkhim", "قِرْطَاسٍ · مِرْصَادًا"],
          ["Waqaf setelah ya sukun atau kasrah", "Tarqiq", "خَبِيرْ · السِّحْرْ"],
          ["Waqaf setelah fathah/dhammah atau huruf sukun yang didahului fathah/dhammah", "Tafkhim", "الْقَمَرْ · النَّارْ · الْفَجْرْ · الْعُسْرْ"],
          ["Kasus tafkhim-tarqiq (dua pilihan)", "Boleh tafkhim atau tarqiq", "كُلُّ فِرْقٍ (waqaf)"],
        ] },
        box("warn", "Cocokkan dengan buku", "Rincian kasus khusus (kasrah tidak asli, ra pada kata tertentu, dan dua pilihan bacaan) dapat berbeda antarbuku. Ikuti daftar dari buku rujukan guru."),
      ],
    },
    {
      id: "x-contoh-ra",
      title: "6. Contoh Bacaan Ra",
      blocks: [
        ex("Ra tafkhim (tebal)", [
          ["رَبِّ", "Fathah + tasydid"],
          ["أَرْسَلَ", "Sukun setelah fathah"],
          ["رُسُلٌ", "Dhammah"],
          ["الْقُرْآنِ", "Sukun setelah dhammah"],
          ["يَرْجُونَ", "Sukun setelah fathah"],
          ["الرَّحْمَٰنِ", "Fathah"],
        ]),
        ex("Ra tarqiq (tipis)", [
          ["رِزْقًا", "Kasrah"],
          ["رِجَالٌ", "Kasrah"],
          ["مِرْيَةٍ", "Sukun setelah kasrah"],
          ["فِرْعَوْنَ", "Sukun setelah kasrah"],
          ["خَبِيرْ", "Waqaf setelah ya sukun"],
          ["قَدِيرْ", "Waqaf setelah ya sukun"],
          ["السِّحْرْ", "Waqaf setelah huruf sukun yang didahului kasrah"],
        ]),
        ex("Ra tafkhim saat waqaf", [
          ["الْقَمَرْ", "Setelah fathah"],
          ["النَّارْ", "Setelah alif"],
          ["الْفَجْرْ", "Setelah huruf sukun yang didahului fathah"],
          ["الْعُسْرْ", "Setelah huruf sukun yang didahului dhammah"],
        ]),
        ex("Ra sukun setelah kasrah diikuti isti'la (tafkhim)", [
          ["قِرْطَاسٍ", "ر ساكن + ط"],
          ["مِرْصَادًا", "ر ساكن + ص"],
        ]),
        ex("Dua pilihan (tafkhim atau tarqiq)", [
          ["كُلُّ فِرْقٍ", "Boleh tafkhim atau tarqiq pada ra (ikuti pegangan guru)"],
        ]),
      ],
    },
  ],
};

export const withExtra = (chapters: import("./content").Chapter[]) =>
  chapters.map((c) => ({ ...c, sections: [...c.sections, ...(EXTRA[c.id] ?? [])] }));
