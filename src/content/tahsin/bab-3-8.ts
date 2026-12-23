import type { Chapter } from "./content";

// Pelajaran III–VIII dan Kelas Pendalaman. Ditulis ulang sebagai bahan ajar; cocokkan dengan buku rujukan guru.
export const CHAPTERS_3_8: Chapter[] = [
  /* ============================ III. SIFAT HURUF ============================ */
  {
    id: "p3", no: "III", title: "Sifat Huruf",
    goals: ["Memahami arti sifat huruf dan pembagiannya", "Mengenal lima pasang sifat yang berlawanan", "Mengenal sifat yang tidak memiliki lawan", "Membedakan huruf tebal (tafkhim) dan tipis (tarqiq)"],
    sections: [
      { id: "arti", title: "1. Apa itu Sifat Huruf?", blocks: [
        { t: "p", text: "Makhraj menjawab 'dari mana huruf keluar'. Sifat menjawab 'bagaimana huruf itu keluar': tebal atau tipis, ada desis atau tidak, tertahan atau mengalir. Dua huruf bisa bermakhraj berdekatan, tetapi terdengar berbeda karena sifatnya berbeda." },
        { t: "box", kind: "key", title: "Dua kelompok sifat", text: "A. Sifat yang punya lawan (lima pasang). B. Sifat yang tidak punya lawan." },
      ] },
      { id: "berlawanan", title: "2. Sifat yang Mempunyai Lawan", blocks: [
        { t: "table", head: ["Pasangan sifat", "Arti", "Huruf"], rows: [
          ["Hams ↔ Jahr", "Desis (nafas mengalir) ↔ jelas (nafas tertahan)", "Hams: فَحَثَّهُ شَخْصٌ سَكَتَ (ف ح ث ه ش خ ص س ك ت). Jahr: huruf selain itu"],
          ["Syiddah ↔ Rakhawah", "Suara tertahan ↔ suara mengalir. Di antaranya ada tawassuth (sedang)", "Syiddah: أَجِدُكَ قَطَبْتَ. Tawassuth: لِنْ عُمَرْ. Rakhawah: huruf selain keduanya"],
          ["Isti'la ↔ Istifal", "Pangkal lidah naik ↔ pangkal lidah turun", "Isti'la: خُصَّ ضَغْطٍ قِظْ (خ ص ض غ ط ق ظ). Istifal: selain itu"],
          ["Ithbaq ↔ Infitah", "Lidah menempel ke langit-langit ↔ terbuka", "Ithbaq: ص ض ط ظ. Infitah: selain itu"],
          ["Idzlaq ↔ Ishmat", "Ringan, keluar dari ujung lidah/bibir ↔ berat", "Idzlaq: فَرَّ مِنْ لُبّ (ف ر م ن ل ب). Ishmat: selain itu"],
        ] },
        { t: "box", kind: "tip", title: "Kunci penghafal", text: "Gunakan jembatan keledai: فَحَثَّهُ شَخْصٌ سَكَتَ (hams), أَجِدُكَ قَطَبْتَ (syiddah), خُصَّ ضَغْطٍ قِظْ (isti'la), فَرَّ مِنْ لُبّ (idzlaq)." },
        { t: "svg", name: "tebal-tipis", caption: "Isti'la membuat huruf terdengar tebal; istifal membuatnya tipis" },
        { t: "img", src: "makhraj-sad-sin.webp", alt: "Perbandingan posisi lidah huruf shad dan sin", caption: "Ilustrasi perbandingan ص dan س" },
        { t: "svg", name: "huruf-tebal", caption: "Tujuh huruf isti'la selalu dibaca tebal" },
      ] },
      { id: "tanpa-lawan", title: "3. Sifat yang Tidak Mempunyai Lawan", blocks: [
        { t: "table", head: ["Sifat", "Huruf", "Keterangan"], rows: [
          ["Shafir", "ص ز س", "Berdesis seperti siulan"],
          ["Qalqalah", "ق ط ب ج د", "Memantul saat sukun (jembatan: قُطْبُ جَدٍّ)"],
          ["Lin", "و ي", "Wau/ya sukun setelah fathah; keluar lembut"],
          ["Inhiraf", "ل ر", "Suara cenderung membelok ke samping/ujung lidah"],
          ["Takrir", "ر", "Ujung lidah bergetar. Jangan sengaja digetarkan berlebihan"],
          ["Tafasysyi", "ش", "Desis menyebar di dalam mulut"],
          ["Istithalah", "ض", "Suara memanjang sepanjang tepi lidah"],
          ["Ghunnah", "ن م", "Dengung yang keluar dari hidung"],
        ] },
        { t: "box", kind: "warn", title: "Qalqalah", text: "Pantulan qalqalah ringan dan cepat. Jangan menambah bunyi vokal 'e' atau 'a' sesudahnya." },
        { t: "arab", text: "يَخْلُقُ · أَحَدٌ · يَدْخُلُونَ", latin: "yakhluqu · aḥad · yadkhulūna", arti: "Latih pantulan pada ق ، د ، خ sukun (qalqalah ada pada ق ط ب ج د)." },
      ] },
      { id: "tebal-tipis", title: "4. Huruf Tebal dan Tipis", blocks: [
        { t: "p", text: "Tafkhim artinya tebal (mulut seperti bulat, suara berat). Tarqiq artinya tipis (suara ringan dan halus)." },
        { t: "list", items: [
          "Selalu tebal: 7 huruf isti'la (خ ص ض غ ط ق ظ).",
          "Kadang tebal, kadang tipis: ر (lihat Pelajaran VIII), ل pada lafaz Allah, dan alif mengikuti huruf sebelumnya.",
          "Selalu tipis: huruf lainnya.",
        ] },
        { t: "arab", text: "سِرَاط · صِرَاط", latin: "sirāth · shirāth", arti: "Beda arti bila salah: bacalah ص dengan tebal." },
      ] },
    ],
    quiz: [
      { q: "Huruf yang selalu dibaca tebal adalah huruf …", options: ["Hams", "Isti'la", "Qalqalah", "Idzlaq"], answer: 1, why: "Huruf isti'la (خ ص ض غ ط ق ظ) selalu tebal." },
      { q: "Huruf qalqalah adalah …", options: ["ق ط ب ج د", "ص ز س", "ل ر", "ن م"], answer: 0, why: "Jembatan penghafal: قُطْبُ جَدٍّ." },
      { q: "Sifat shafir (berdesis) dimiliki huruf …", options: ["ص ز س", "ل ر", "ب م", "ف و"], answer: 0, why: "Shafir: ص ز س." },
      { q: "Lawan dari isti'la adalah …", options: ["Infitah", "Istifal", "Ishmat", "Jahr"], answer: 1, why: "Isti'la (naik) berlawanan dengan istifal (turun)." },
      { q: "Ghunnah (dengung) terdapat pada huruf …", options: ["ن dan م", "ب dan م", "ل dan ر", "ق dan ك"], answer: 0, why: "Ghunnah dimiliki nun dan mim." },
    ],
  },

  /* ================== IV. HUKUM NUN SUKUN DAN TANWIN ================== */
  {
    id: "p4", no: "IV", title: "Hukum Nun Sukun dan Tanwin",
    goals: ["Mengenali nun sukun dan tanwin", "Menyebutkan lima hukum dan hurufnya", "Mempraktikkan dengung dan peleburan dengan benar", "Mengenal hukum nun/mim bertasydid dan tanda baca Al-Qur'an"],
    sections: [
      { id: "peta", title: "1. Peta Lima Hukum", blocks: [
        { t: "p", text: "Nun sukun (نْ) dan tanwin (ــً ــٍ ــٌ) berhukum sama. Hukumnya ditentukan oleh huruf yang datang setelahnya." },
        { t: "svg", name: "nun-sukun", caption: "6 + 4 + 2 + 1 + 15 = 28 huruf hijaiyah" },
        { t: "box", kind: "tip", title: "Cara cepat", text: "Lihat huruf sesudah nun sukun/tanwin, lalu cocokkan dengan kelompoknya. Huruf ikhfa paling banyak (15), sisanya mudah dihafal." },
      ] },
      { id: "izhar", title: "2. Izhar Halqi", blocks: [
        { t: "p", text: "Nun sukun/tanwin dibaca jelas tanpa dengung bila bertemu huruf tenggorokan: ء ه ع ح غ خ." },
        { t: "arab", text: "مَنْ آمَنَ · مِنْ هَادٍ · عَلِيمٌ عَلِيمٌ", latin: "man āmana · min hādin · ‘alīmun ‘alīm" },
      ] },
      { id: "idgham", title: "3. Idgham", blocks: [
        { t: "list", items: [
          "Idgham bighunnah: ي ن م و (يَنْمُو). Nun melebur ke huruf berikutnya disertai dengung sekitar dua ketukan.",
          "Idgham bilaghunnah: ل ر. Nun melebur sempurna tanpa dengung.",
        ] },
        { t: "arab", text: "مَنْ يَقُولُ · مِنْ نَصِيرٍ · مِنْ رَبِّهِمْ · هُدًى لِلْمُتَّقِينَ", latin: "may-yaqūlu · min-naṣīr · mir-rabbihim · hudal-lilmuttaqīn" },
        { t: "box", kind: "warn", title: "Pengecualian", text: "Jika nun sukun dan huruf ي/و berada dalam satu kata, hukumnya izhar (tanpa peleburan). Contohnya الدُّنْيَا، قِنْوَانٌ، صِنْوَانٌ، بُنْيَانٌ." },
      ] },
      { id: "iqlab", title: "4. Iqlab", blocks: [
        { t: "p", text: "Nun sukun/tanwin bertemu ب diubah bunyinya menjadi mim, disertai dengung. Bibir dirapatkan dengan ringan." },
        { t: "arab", text: "مِنْ بَعْدِ · سَمِيعٌ بَصِيرٌ", latin: "mim ba‘di · samī‘um baṣīr" },
      ] },
      { id: "ikhfa", title: "5. Ikhfa Haqiqi", blocks: [
        { t: "p", text: "Nun sukun/tanwin dibaca samar (antara izhar dan idgham) dengan dengung bila bertemu 15 huruf: ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك. Ujung lidah tidak menyentuh makhraj nun; arahkan ke makhraj huruf berikutnya." },
        { t: "arab", text: "مِنْ ثَمَرَةٍ · أَنْتُمْ · مَنْ كَانَ", latin: "min tsamaratin · antum · man kāna" },
        { t: "box", kind: "key", title: "Ketukan dengung", text: "Dengung ikhfa, idgham bighunnah, dan iqlab sekitar dua ketukan." },
      ] },
      { id: "tasydid", title: "6. Nun dan Mim Bertasydid", blocks: [
        { t: "p", text: "Nun atau mim yang bertasydid wajib berdengung sekitar dua ketukan (ghunnah musyaddadah)." },
        { t: "arab", text: "إِنَّ · ثُمَّ · الْجَنَّةِ · عَمَّ", latin: "inna · tsumma · al-jannati · ‘amma" },
      ] },
      { id: "tanda", title: "7. Mengenal Tanda Baca dalam Al-Qur'an", blocks: [
        { t: "table", head: ["Tanda", "Nama", "Fungsi"], rows: [
          ["بَ", "Fathah", "Bunyi 'a'"], ["بِ", "Kasrah", "Bunyi 'i'"], ["بُ", "Dhammah", "Bunyi 'u'"],
          ["بْ", "Sukun", "Huruf mati"], ["بّ", "Tasydid", "Huruf dilipatgandakan"],
          ["بً بٍ بٌ", "Tanwin", "Tambahan bunyi 'n' di akhir kata"], ["ٓ", "Tanda mad", "Bacaan dipanjangkan"],
        ] },
      ] },
      { id: "latihan", title: "8. Latihan Pengucapan", blocks: [
        { t: "arab", text: "مِنْ عِلْمٍ · مِنْ غِلٍّ · مِنْ وَلِيٍّ · مِنْ لَدُنْهُ · مِنْ بَعْدِ · مِنْ قَبْلُ", latin: "Sebutkan hukumnya satu per satu." },
        { t: "list", items: ["مِنْ عِلْمٍ → izhar halqi", "مِنْ وَلِيٍّ → idgham bighunnah", "مِنْ لَدُنْهُ → idgham bilaghunnah", "مِنْ بَعْدِ → iqlab", "مِنْ قَبْلُ → ikhfa haqiqi"] },
      ] },
    ],
    quiz: [
      { q: "Nun sukun bertemu huruf ب hukumnya …", options: ["Izhar", "Iqlab", "Ikhfa", "Idgham"], answer: 1, why: "Nun sukun/tanwin bertemu ba = iqlab." },
      { q: "Huruf idgham bighunnah adalah …", options: ["ل ر", "ي ن م و", "ء ه ع ح غ خ", "ب"], answer: 1, why: "Jembatan penghafal: يَنْمُو." },
      { q: "Jumlah huruf ikhfa haqiqi adalah …", options: ["4", "6", "15", "28"], answer: 2, why: "Ikhfa haqiqi memiliki 15 huruf." },
      { q: "Pada kata الدُّنْيَا nun sukun dibaca …", options: ["Idgham bighunnah", "Izhar (satu kata)", "Iqlab", "Ikhfa"], answer: 1, why: "Nun sukun dan ya dalam satu kata dibaca izhar." },
      { q: "Panjang dengung nun/mim bertasydid sekitar …", options: ["1 ketukan", "2 ketukan", "4 ketukan", "6 ketukan"], answer: 1, why: "Ghunnah musyaddadah sekitar dua ketukan." },
    ],
  },

  /* ======================== V. HUKUM MIM SUKUN ======================== */
  {
    id: "p5", no: "V", title: "Hukum Mim Sukun",
    goals: ["Menyebutkan tiga hukum mim sukun", "Membedakan ikhfa syafawi, idgham mimi, dan izhar syafawi", "Menghindari kesalahan membaca mim sukun sebelum و dan ف"],
    sections: [
      { id: "peta", title: "1. Tiga Hukum Mim Sukun", blocks: [
        { t: "svg", name: "mim-sukun", caption: "Hukum mim sukun ditentukan oleh huruf sesudahnya" },
      ] },
      { id: "ikhfa", title: "2. Ikhfa Syafawi", blocks: [
        { t: "p", text: "Mim sukun bertemu ب dibaca samar dengan dengung sekitar dua ketukan. Bibir dirapatkan ringan, tidak ditekan keras." },
        { t: "arab", text: "تَرْمِيهِمْ بِحِجَارَةٍ", latin: "tarmīhim biḥijāratin" },
      ] },
      { id: "idgham", title: "3. Idgham Mimi (Mutamatsilain)", blocks: [
        { t: "p", text: "Mim sukun bertemu mim dilebur menjadi satu mim bertasydid dengan dengung sekitar dua ketukan." },
        { t: "arab", text: "لَهُمْ مَا · أَمْ مَنْ", latin: "lahum-mā · am-man" },
      ] },
      { id: "izhar", title: "4. Izhar Syafawi", blocks: [
        { t: "p", text: "Mim sukun bertemu 26 huruf selain ب dan م dibaca jelas tanpa dengung." },
        { t: "box", kind: "warn", title: "Hati-hati bertemu و dan ف", text: "Mim sukun sebelum و atau ف sering tersamar. Rapatkan bibir sejenak sebelum membaca و atau ف agar tetap jelas, jangan dikaburkan menjadi ikhfa." },
        { t: "arab", text: "هُمْ فِيهَا · أَنْتُمْ وَ", latin: "hum fīhā · antum wa" },
      ] },
    ],
    quiz: [
      { q: "Mim sukun bertemu ب hukumnya …", options: ["Izhar syafawi", "Ikhfa syafawi", "Idgham mimi", "Iqlab"], answer: 1, why: "Mim sukun + ba = ikhfa syafawi." },
      { q: "Mim sukun bertemu mim dibaca …", options: ["Izhar", "Ikhfa", "Idgham mimi", "Qalqalah"], answer: 2, why: "Itu idgham mimi (mutamatsilain)." },
      { q: "Mim sukun bertemu huruf selain ب dan م dibaca …", options: ["Samar", "Jelas (izhar syafawi)", "Lebur", "Mad"], answer: 1, why: "Izhar syafawi: jelas tanpa dengung." },
    ],
  },

  /* ========================= VI. HUKUM IDGHAM ========================= */
  {
    id: "p6", no: "VI", title: "Hukum Idgham",
    goals: ["Mengerti arti idgham", "Membedakan mutamatsilain, mutajanisain, dan mutaqaribain", "Membedakan idgham kamil dan naqish"],
    sections: [
      { id: "arti", title: "1. Arti Idgham", blocks: [
        { t: "p", text: "Idgham ialah memasukkan satu huruf sukun ke huruf berikutnya sehingga terbaca seperti satu huruf bertasydid. Pada pelajaran ini idgham ditinjau dari dua sisi: hubungan makhraj dan sifat, serta kesempurnaannya." },
      ] },
      { id: "jenis", title: "2. Jenis Idgham Menurut Makhraj dan Sifat", blocks: [
        { t: "svg", name: "idgham", caption: "Tiga jenis idgham" },
        { t: "table", head: ["Jenis", "Syarat", "Contoh"], rows: [
          ["Mutamatsilain", "Makhraj dan sifat sama", "اضْرِبْ بِّعَصَاكَ (ب+ب)"],
          ["Mutajanisain", "Makhraj sama, sifat beda", "قَدْ تَّبَيَّنَ (د+ت) · إِذْ ظَّلَمْتُمْ (ذ+ظ)"],
          ["Mutaqaribain", "Makhraj atau sifat berdekatan", "قُلْ رَّبِّ (ل+ر) · نَخْلُقكُّم (ق+ك)"],
        ] },
      ] },
      { id: "kesempurnaan", title: "3. Idgham Kamil dan Naqish", blocks: [
        { t: "list", items: [
          "Idgham kamil (sempurna): huruf pertama lebur seluruhnya, sifatnya pun hilang.",
          "Idgham naqish (kurang): huruf pertama lebur tetapi sebagian sifatnya masih terdengar. Contoh: أَحَطتُ، بَسَطتَّ (sifat ithbaq/isti'la ط masih terdengar).",
        ] },
        { t: "box", kind: "warn", title: "Cocokkan dengan buku", text: "Rincian huruf pada idgham naqish berbeda-beda antarbuku. Gunakan daftar dari buku rujukan guru." },
      ] },
    ],
    quiz: [
      { q: "Dua huruf yang makhraj dan sifatnya sama disebut …", options: ["Mutamatsilain", "Mutajanisain", "Mutaqaribain", "Mutabaidain"], answer: 0, why: "Mutamatsilain: sama makhraj dan sifat." },
      { q: "قَدْ تَّبَيَّنَ termasuk idgham …", options: ["Mutamatsilain", "Mutajanisain", "Mutaqaribain", "Bighunnah"], answer: 1, why: "Dal dan ta: makhraj sama, sifat beda." },
      { q: "Idgham yang sebagian sifat huruf pertamanya masih terdengar disebut …", options: ["Kamil", "Naqish", "Shaghir", "Kabir"], answer: 1, why: "Itu idgham naqish." },
    ],
  },

  /* =========================== VII. HUKUM MAD =========================== */
  {
    id: "p7", no: "VII", title: "Hukum Mad",
    goals: ["Mengerti arti mad dan huruf mad", "Membedakan mad ashliy dan mad far'i", "Mengenali mad yang bertemu hamzah dan sukun", "Menyebutkan panjang bacaan tiap mad"],
    sections: [
      { id: "arti", title: "1. Arti Mad dan Pembagiannya", blocks: [
        { t: "p", text: "Mad artinya memanjangkan suara. Huruf mad ada tiga: alif setelah fathah, wau sukun setelah dhammah, dan ya sukun setelah kasrah. Mad terbagi dua: mad ashliy (asal) dan mad far'i (cabang)." },
        { t: "svg", name: "panjang-mad", caption: "Panjang bacaan mad (1 harakat ≈ 1 ketukan)" },
      ] },
      { id: "ashliy", title: "2. Mad Ashliy (Thabi'i)", blocks: [
        { t: "p", text: "Mad ashliy dibaca 2 harakat. Termasuk di dalamnya:" },
        { t: "list", items: [
          "Mad thabi'i: ا و ي mad tanpa sebab lain. Contoh قَالَ، يَقُولُ، قِيلَ.",
          "Mad 'iwadh: tanwin fathah di akhir kata saat waqaf menjadi alif. Contoh عَلِيمًا → عَلِيمَا.",
          "Mad shilah qashirah (shugra): ha dhamir (هـ) di antara dua huruf berharakat, dibaca 2 harakat. Contoh لَهُ مَا.",
          "Mad thabi'i harfi: huruf pembuka surat dengan bacaan dua harakat (حي طهر).",
        ] },
      ] },
      { id: "hamzah", title: "3. Mad Far'i yang Bertemu Hamzah", blocks: [
        { t: "table", head: ["Mad", "Ciri", "Panjang"], rows: [
          ["Wajib Muttashil", "Mad dan hamzah dalam satu kata (جَاءَ)", "4 atau 5 harakat (wajib)"],
          ["Jaiz Munfashil", "Mad di akhir kata, hamzah di awal kata berikutnya (بِمَا أُنزِلَ)", "2, 4, atau 5 harakat"],
          ["Shilah Kubra (Thawilah)", "Ha dhamir bertemu hamzah (مَالَهُ أَخْلَدَهُ)", "4 atau 5 harakat"],
          ["Badal", "Hamzah mendahului huruf mad (آمَنُوا)", "2 harakat"],
        ] },
      ] },
      { id: "sukun", title: "4. Mad Far'i yang Bertemu Sukun", blocks: [
        { t: "table", head: ["Mad", "Ciri", "Panjang"], rows: [
          ["'Aridh lis Sukun", "Huruf mad sebelum huruf terakhir yang disukunkan karena waqaf (نَسْتَعِينُ)", "2, 4, atau 6 harakat"],
          ["Lin", "Wau/ya sukun setelah fathah, lalu huruf akhir waqaf (خَوْفٌ)", "2, 4, atau 6 harakat"],
          ["Lazim Kalimi Mutsaqqal", "Huruf mad + huruf bertasydid dalam satu kata (الضَّالِّينَ)", "6 harakat (wajib)"],
          ["Lazim Kalimi Mukhaffaf", "Huruf mad + sukun tanpa tasydid dalam satu kata (آلْآنَ)", "6 harakat"],
          ["Lazim Harfi Mutsaqqal / Mukhaffaf", "Huruf pembuka surat dengan bacaan 6 harakat (الٓمٓ، نٓ)", "6 harakat"],
        ] },
        { t: "box", kind: "key", title: "Aturan panjang", text: "Jika dua mad bertemu dalam satu bacaan, samakan panjangnya. Misalnya bila mad jaiz dibaca 4, mad jaiz lain dalam ayat itu juga 4." },
      ] },
    ],
    quiz: [
      { q: "Mad yang wajib dibaca 6 harakat adalah mad …", options: ["Thabi'i", "Lazim", "Badal", "Jaiz munfashil"], answer: 1, why: "Mad lazim selalu 6 harakat." },
      { q: "جَاءَ termasuk mad …", options: ["Badal", "Wajib muttashil", "Lin", "Jaiz munfashil"], answer: 1, why: "Mad dan hamzah dalam satu kata." },
      { q: "آمَنُوا termasuk mad …", options: ["Badal", "Wajib muttashil", "Shilah kubra", "'Aridh lis sukun"], answer: 0, why: "Hamzah mendahului huruf mad." },
      { q: "Panjang mad ashliy adalah …", options: ["2 harakat", "4 harakat", "5 harakat", "6 harakat"], answer: 0, why: "Mad ashliy dibaca dua harakat." },
      { q: "Mad yang terjadi karena waqaf pada huruf akhir disebut mad …", options: ["Lazim", "Badal", "'Aridh lis sukun", "Muttashil"], answer: 2, why: "Sukun yang datang karena waqaf = 'aridh lis sukun." },
    ],
  },

  /* ========================== VIII. HUKUM RA ========================== */
  {
    id: "p8", no: "VIII", title: "Hukum Bacaan Ra (ر)",
    goals: ["Mengenali kapan ra dibaca tebal (tafkhim) dan tipis (tarqiq)", "Menerapkan hukum ra pada bacaan sehari-hari"],
    sections: [
      { id: "peta", title: "1. Ringkasan", blocks: [
        { t: "svg", name: "hukum-ra", caption: "Tiga kondisi bacaan ra" },
      ] },
      { id: "tafkhim", title: "2. Ra Dibaca Tebal (Tafkhim)", blocks: [
        { t: "list", items: [
          "Ra berharakat fathah atau dhammah: رَبَّ، رُسُلٌ.",
          "Ra sukun setelah fathah atau dhammah: أَرْسَلَ، يُرْزَقُونَ.",
          "Ra sukun setelah kasrah yang datang belakangan (bukan asli), misalnya pada hamzah washal: اِرْجِعُوا.",
          "Ra sukun setelah kasrah asli yang diikuti huruf isti'la dalam satu kata: قِرْطَاسٍ، مِرْصَادًا.",
        ] },
      ] },
      { id: "tarqiq", title: "3. Ra Dibaca Tipis (Tarqiq)", blocks: [
        { t: "list", items: [
          "Ra berharakat kasrah: رِزْقًا.",
          "Ra sukun setelah kasrah asli tanpa huruf isti'la sesudahnya: فِرْعَوْنَ، مِرْيَةٍ.",
          "Ra waqaf setelah ya sukun: خَبِيرْ، بَصِيرْ.",
        ] },
      ] },
      { id: "keduanya", title: "4. Boleh Tebal atau Tipis", blocks: [
        { t: "p", text: "Pada kata فِرْقٍ (ra sukun setelah kasrah, lalu huruf isti'la yang berharakat kasrah) boleh dibaca tipis atau tebal." },
        { t: "box", kind: "warn", title: "Cocokkan dengan buku", text: "Pembahasan rinci ra waqaf dan kasus khusus lainnya berbeda tingkat kedalamannya antarbuku. Ikuti buku rujukan guru." },
      ] },
    ],
    quiz: [
      { q: "Ra berharakat kasrah dibaca …", options: ["Tebal", "Tipis", "Boleh keduanya", "Mad"], answer: 1, why: "Ra berkasrah selalu tipis." },
      { q: "أَرْسَلَ: ra sukun setelah fathah dibaca …", options: ["Tebal", "Tipis", "Boleh keduanya", "Dengung"], answer: 0, why: "Ra sukun setelah fathah = tafkhim." },
      { q: "فِرْعَوْنَ: ra sukun setelah kasrah asli dan tanpa isti'la dibaca …", options: ["Tebal", "Tipis", "Qalqalah", "Ikhfa"], answer: 1, why: "Ra sukun setelah kasrah asli = tarqiq." },
    ],
  },

  /* ========================= KELAS PENDALAMAN ========================= */
  {
    id: "pend", no: "Pendalaman", title: "Program Pendalaman",
    goals: ["Mengenal waqaf dan ibtida' beserta tanda waqaf", "Mengenal ayat-ayat gharibah", "Mengenal nun 'iwadh/nun washal"],
    sections: [
      { id: "waqaf", title: "1. Waqaf dan Ibtida'", blocks: [
        { t: "p", text: "Waqaf ialah berhenti sejenak untuk bernapas pada akhir kata dengan niat melanjutkan bacaan. Ibtida' ialah memulai bacaan setelah berhenti. Berhenti dan memulai harus di tempat yang tidak merusak makna." },
        { t: "table", head: ["Tanda", "Nama", "Arti"], rows: [
          ["مـ", "Waqaf lazim", "Wajib berhenti"],
          ["لا", "Laa", "Jangan berhenti"],
          ["ج", "Ja'iz", "Boleh berhenti atau lanjut"],
          ["قلى", "Al-waqfu aula", "Berhenti lebih baik"],
          ["صلى", "Al-washlu aula", "Menyambung lebih baik"],
          ["∴ ∴", "Mu'anaqah", "Berhenti di salah satu dari dua titik tiga"],
        ] },
        { t: "box", kind: "warn", title: "Cocokkan dengan mushaf", text: "Bentuk tanda waqaf dapat berbeda antar-mushaf. Rujuk keterangan di halaman awal mushaf yang dipakai." },
      ] },
      { id: "gharibah", title: "2. Ayat-ayat Gharibah (Bacaan Khusus)", blocks: [
        { t: "p", text: "Ada beberapa tempat dalam Al-Qur'an yang cara bacanya khusus dan harus dihafal tempatnya:" },
        { t: "list", items: [
          "Saktah (berhenti sebentar tanpa napas): empat tempat, yaitu Al-Kahf ayat 1, Yasin ayat 52, Al-Qiyamah ayat 27, dan Al-Muthaffifin ayat 14.",
          "Isymam: pada kata تَأْمَنَّا (Yusuf ayat 11).",
          "Imalah: pada kata مَجْرٰىهَا (Hud ayat 41).",
          "Tashil: pada kata ءَاَعْجَمِيٌّ (Fushshilat ayat 44).",
        ] },
      ] },
      { id: "nun-washal", title: "3. Nun 'Iwadh / Nun Washal", blocks: [
        { t: "p", text: "Jika tanwin bertemu hamzah washal, tanwin dibaca kasrah ringan atau dhammah/fathah sesuai harakat tanwin lalu disambung. Aturan rinci dan contohnya ikuti buku rujukan." },
      ] },
      { id: "menyusul", title: "4. Materi yang Menyusul", blocks: [
        { t: "box", kind: "key", title: "Menunggu materi dari buku", text: "Mengenal nabr serta kaidah mad jaiz dari Jalur Thayyibatun Nasyr perlu mengikuti penjelasan buku rujukan secara tepat. Kirim halaman yang boleh dipakai agar bab ini dilengkapi." },
      ] },
    ],
    quiz: [
      { q: "Tanda waqaf yang berarti 'jangan berhenti' adalah …", options: ["مـ", "لا", "ج", "صلى"], answer: 1, why: "لا berarti jangan berhenti." },
      { q: "Jumlah tempat saktah yang disebut pada pelajaran ini adalah …", options: ["1", "2", "4", "6"], answer: 2, why: "Al-Kahf: 1, Yasin: 52, Al-Qiyamah: 27, Al-Muthaffifin: 14." },
    ],
  },
];
