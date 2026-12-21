import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState, useEffect } from "react";
import { Smartphone, Tablet, Laptop, HelpCircle, Camera, Mic, Upload, Send, Image as ImageIcon, LinkIcon, CheckCircle2, AlertTriangle, Sparkles } from "lucide-react";
import { DashboardShell } from "@/components/dashboard-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/_authenticated/panduan")({
  head: () => ({
    meta: [
      { title: "Panduan Pengguna — Pelajaranku" },
      { name: "description", content: "Panduan lengkap cara mengirim tugas dan menggunakan fitur Pelajaranku di HP, tablet, maupun laptop." },
      { property: "og:title", content: "Panduan Pengguna — Pelajaranku" },
      { property: "og:description", content: "Cara mengirim tugas foto, rekaman suara, kuis, dan link — dijelaskan per perangkat." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PanduanPage,
});

type Device = "hp" | "tablet" | "laptop";

function detectDevice(): Device {
  if (typeof window === "undefined") return "laptop";
  const w = window.innerWidth;
  const ua = navigator.userAgent.toLowerCase();
  if (/ipad|tablet/.test(ua) || (w >= 768 && w < 1180 && /mobi|android/.test(ua))) return "tablet";
  if (w < 768 || /mobi|android|iphone/.test(ua)) return "hp";
  return "laptop";
}

function PanduanPage() {
  const { role } = useAuth();
  const [device, setDevice] = useState<Device>("laptop");
  useEffect(() => { setDevice(detectDevice()); }, []);

  const isGuru = role === "guru" || role === "admin";

  return (
    <DashboardShell accent={isGuru ? "guru" : "siswa"}>
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="space-y-2">
          <div className="flex items-center gap-2 text-primary-ink">
            <HelpCircle className="h-6 w-6" />
            <h1 className="text-2xl font-black sm:text-3xl">Panduan Pengguna</h1>
          </div>
          <p className="text-sm text-muted-foreground">
            Petunjuk singkat cara mengirim tugas & memakai fitur Pelajaranku. Pilih perangkat yang sedang kamu pakai.
          </p>
        </header>

        <Card className="p-4 border-2 border-primary/30 bg-primary/5">
          <div className="flex flex-wrap items-start gap-3">
            <div className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground shrink-0">
              <Upload className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-bold">Panduan Offline (tanpa internet)</div>
              <p className="mt-1 text-sm text-muted-foreground">
                Buka sekali saat online, lalu simpan/bookmark — halaman ringan ini bisa dibaca kembali walau sinyal hilang.
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Button asChild size="sm" variant="quest">
                  <a href="/panduan-offline.html" target="_blank" rel="noopener">Buka Panduan Offline</a>
                </Button>
                <Button asChild size="sm" variant="outline">
                  <a href="/panduan-offline.html" download="panduan-pelajaranku.html">💾 Unduh ke Perangkat</a>
                </Button>
              </div>
            </div>
          </div>
        </Card>


        <DevicePicker value={device} onChange={setDevice} />

        <DeviceTips device={device} />

        <section className="space-y-3">
          <h2 className="text-lg font-bold flex items-center gap-2"><Sparkles className="h-5 w-5 text-primary-ink" /> Cara Mengirim Tugas</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <GuideCard
              icon={<Camera className="h-5 w-5" />}
              title="Tugas Foto / Gambar"
              steps={
                device === "hp"
                  ? [
                      "Buka menu Tugas, pilih tugas yang bertipe foto.",
                      "Ketuk tombol Ambil Foto untuk memakai kamera, atau Pilih dari Galeri.",
                      "Pastikan gambar jelas & tidak lebih dari 15MB.",
                      "Tekan Kirim. Tunggu sampai muncul notifikasi berhasil.",
                    ]
                  : device === "tablet"
                  ? [
                      "Buka menu Tugas dari sidebar.",
                      "Ketuk Ambil Foto (kamera tablet) atau Pilih dari Galeri.",
                      "Periksa pratinjau, lalu tekan Kirim.",
                    ]
                  : [
                      "Buka menu Tugas dari sidebar.",
                      "Klik Pilih File dan cari gambar di komputer.",
                      "Pastikan ukuran ≤ 15MB (JPG/PNG).",
                      "Klik Kirim.",
                    ]
              }
            />
            <GuideCard
              icon={<Mic className="h-5 w-5" />}
              title="Tugas Rekaman Suara"
              steps={
                device === "hp"
                  ? [
                      "Buka tugas, ketuk tombol 🎙️ Rekam.",
                      "Izinkan akses mikrofon saat browser bertanya.",
                      "Rekam suaramu, tekan Stop bila selesai.",
                      "Dengar ulang, lalu tekan Kirim.",
                      "Tips iPhone/Safari: pakai Safari terbaru agar rekaman lancar.",
                    ]
                  : [
                      "Buka tugas, klik Rekam.",
                      "Izinkan akses mikrofon di pop-up browser.",
                      "Setelah selesai, klik Stop lalu dengarkan ulang.",
                      "Klik Kirim.",
                    ]
              }
            />
            <GuideCard
              icon={<LinkIcon className="h-5 w-5" />}
              title="Tugas Link (Google Form / Quiz)"
              steps={[
                "Buka tugas, klik tombol link yang diberikan guru.",
                "Kerjakan di tab/aplikasi yang terbuka.",
                "Kembali ke Pelajaranku, tandai selesai bila diminta.",
              ]}
            />
            <GuideCard
              icon={<CheckCircle2 className="h-5 w-5" />}
              title="Kuis Pilihan Ganda"
              steps={[
                "Buka tugas bertipe Kuis.",
                "Jawab setiap soal — jawaban tersimpan otomatis.",
                "Setelah semua terjawab, tekan Kirim Jawaban.",
                "Nilai muncul langsung setelah dikirim.",
              ]}
            />
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold flex items-center gap-2"><AlertTriangle className="h-5 w-5 text-theme-amber-500" /> Sebelum Kirim, Periksa</h2>
          <Card className="p-4 space-y-2 text-sm">
            <p>• <b>Tenggat waktu</b>: jika sudah lewat, tombol Kirim otomatis dinonaktifkan.</p>
            <p>• <b>Koneksi internet</b>: pastikan sinyal stabil, terutama untuk upload rekaman/foto.</p>
            <p>• <b>Ukuran file</b>: foto & audio maks 15MB.</p>
            <p>• <b>Browser</b>: gunakan Chrome / Safari / Edge / Samsung Internet versi terbaru.</p>
            <p>• Jika error muncul, baca pesannya — biasanya menjelaskan penyebabnya (tenggat lewat, file terlalu besar, dsb).</p>
          </Card>
        </section>

        <Troubleshooting device={device} />


        <section className="space-y-3">
          <h2 className="text-lg font-bold">Fitur Utama</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {(isGuru ? GURU_FEATURES : SISWA_FEATURES).map((f) => (
              <Card key={f.title} className="p-4">
                <div className="font-semibold">{f.title}</div>
                <p className="mt-1 text-sm text-muted-foreground">{f.desc}</p>
              </Card>
            ))}
          </div>
        </section>

        <ResponsiveChecklist />

        <section className="space-y-3">
          <h2 className="text-lg font-bold flex items-center gap-2"><Upload className="h-5 w-5 text-primary-ink" /> Pasang di Layar Utama</h2>
          <Card className="p-4 space-y-2 text-sm">
            {device === "hp" && (
              <>
                <p><b>Android (Chrome):</b> Ketuk menu ⋮ → <i>Tambahkan ke layar utama</i>.</p>
                <p><b>iPhone (Safari):</b> Ketuk ikon Share ⬆️ → <i>Add to Home Screen</i>.</p>
              </>
            )}
            {device === "tablet" && (
              <p>Buka menu browser lalu pilih <i>Add to Home Screen</i> / <i>Install app</i> untuk akses cepat.</p>
            )}
            {device === "laptop" && (
              <p>Di Chrome / Edge, klik ikon ⊕ di address bar untuk <i>Install Pelajaranku</i> sebagai aplikasi desktop.</p>
            )}
          </Card>
        </section>

        <div className="pt-2">
          <Button asChild variant="outline">
            <a href={isGuru ? "/dashboard/guru" : "/dashboard/siswa"}>Kembali ke Dashboard</a>
          </Button>
        </div>
      </div>
    </DashboardShell>
  );
}

function DevicePicker({ value, onChange }: { value: Device; onChange: (d: Device) => void }) {
  const items: { key: Device; label: string; icon: React.ReactNode }[] = [
    { key: "hp", label: "HP", icon: <Smartphone className="h-4 w-4" /> },
    { key: "tablet", label: "Tablet", icon: <Tablet className="h-4 w-4" /> },
    { key: "laptop", label: "Laptop", icon: <Laptop className="h-4 w-4" /> },
  ];
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((it) => (
        <Button
          key={it.key}
          size="sm"
          variant={value === it.key ? "default" : "outline"}
          onClick={() => onChange(it.key)}
          className="gap-2"
        >
          {it.icon} {it.label}
        </Button>
      ))}
    </div>
  );
}

function DeviceTips({ device }: { device: Device }) {
  const map: Record<Device, { title: string; tips: string[] }> = {
    hp: {
      title: "Tips untuk HP",
      tips: [
        "Putar HP ke mode potret untuk tampilan optimal.",
        "Beri izin Kamera & Mikrofon saat browser meminta.",
        "Gunakan Chrome (Android) atau Safari (iPhone) versi terbaru.",
        "Jika halaman terasa lambat, tutup tab lain & refresh.",
      ],
    },
    tablet: {
      title: "Tips untuk Tablet",
      tips: [
        "Mode landscape mempermudah membaca daftar tugas panjang.",
        "Gunakan stylus/jari untuk mengetik jawaban di kolom teks.",
        "Aktifkan pemblokir iklan? Nonaktifkan untuk domain ini agar upload lancar.",
      ],
    },
    laptop: {
      title: "Tips untuk Laptop / PC",
      tips: [
        "Gunakan Chrome / Edge / Firefox versi terbaru.",
        "Untuk kuis panjang, jangan tutup tab sebelum menekan Kirim.",
        "Shortcut: gunakan Tab & Enter untuk berpindah antar kolom lebih cepat.",
      ],
    },
  };
  const d = map[device];
  return (
    <Card className="p-4">
      <div className="mb-2 font-semibold">{d.title}</div>
      <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
        {d.tips.map((t) => <li key={t}>{t}</li>)}
      </ul>
    </Card>
  );
}

function GuideCard({ icon, title, steps }: { icon: React.ReactNode; title: string; steps: string[] }) {
  return (
    <Card className="p-4">
      <div className="mb-2 flex items-center gap-2 font-semibold">
        <span className="text-primary-ink">{icon}</span>{title}
      </div>
      <ol className="list-decimal space-y-1 pl-5 text-sm">
        {steps.map((s, i) => <li key={i}>{s}</li>)}
      </ol>
    </Card>
  );
}

function Troubleshooting({ device }: { device: Device }) {
  const cam = device === "hp"
    ? [
        "Android Chrome: ketuk 🔒/ⓘ di address bar → Izin situs → aktifkan Kamera & Mikrofon → muat ulang halaman.",
        "iPhone Safari: Pengaturan iOS → Safari → Kamera/Mikrofon → Izinkan; atau saat pop-up muncul, pilih Izinkan.",
        "Kalau kamera dipakai aplikasi lain (Zoom/WA), tutup dulu aplikasi itu.",
        "Coba mode Bukan Penyamaran (Incognito sering memblokir kamera/mikrofon).",
      ]
    : device === "tablet"
    ? [
        "Ketuk ikon 🔒 di address bar → Izin situs → Izinkan Kamera & Mikrofon → muat ulang.",
        "iPad Safari: Pengaturan → Safari → Kamera/Mikrofon → Izinkan.",
        "Tutup aplikasi lain yang sedang memakai kamera (Zoom/Meet).",
      ]
    : [
        "Klik 🔒 di address bar → Site settings → izinkan Camera & Microphone → reload.",
        "Windows: Settings → Privacy → Camera/Microphone → pastikan browser diizinkan.",
        "macOS: System Settings → Privacy & Security → Camera/Microphone → centang browser.",
        "Tutup Zoom/Meet/OBS bila sedang berjalan — mereka mengunci perangkat.",
      ];

  const size = device === "hp"
    ? [
        "Batas 15 MB per foto/audio. Foto HP modern sering 5–8 MB — aman.",
        "Kalau ditolak, buka foto di Galeri → Edit → Simpan sebagai (kompres) atau screenshot lalu kirim ulang.",
        "Untuk rekaman panjang, coba pecah menjadi 2 rekaman pendek.",
      ]
    : device === "tablet"
    ? [
        "Batas 15 MB. Foto tablet biasanya di bawah batas.",
        "Kalau terlalu besar: buka Foto → Edit → Simpan salinan lebih kecil.",
      ]
    : [
        "Batas 15 MB per file. Gunakan Paint / Preview / Photos untuk resize ke ≤ 1600px lebar.",
        "Bisa juga pakai TinyPNG/Squoosh di browser untuk mengecilkan foto tanpa aplikasi.",
      ];

  const fmt = [
    "Foto: JPG / JPEG / PNG / WEBP / HEIC. HEIC (iPhone) otomatis dikonversi — kalau gagal, ubah Pengaturan iOS → Kamera → Format → Paling Kompatibel.",
    "Audio (rekaman langsung dari tombol Rekam): m4a / mp3 / webm / ogg / wav — semua didukung.",
    "Link: gunakan URL lengkap diawali https:// (contoh: https://forms.gle/...).",
    "Kalau file muncul tanpa ekstensi (mis. dari WhatsApp), ganti nama & tambahkan .jpg atau .mp3.",
  ];

  const network = device === "hp" || device === "tablet"
    ? [
        "Sinyal lemah bikin upload berhenti. Dekatkan ke Wi-Fi atau pindah ke tempat sinyal 4G/5G.",
        "Jangan menutup tab/browser sebelum muncul notifikasi Berhasil.",
        "Kalau macet lama, tarik untuk refresh lalu kirim ulang (jawaban rekaman/foto perlu dipilih ulang).",
      ]
    : [
        "Kalau upload macet: cek indikator Wi-Fi / kabel LAN.",
        "Coba nonaktifkan VPN atau ekstensi pemblokir (uBlock, Privacy Badger) — kadang memblok upload storage.",
        "Kalau kantor/sekolah pakai proxy, minta akses ke pelajaranku.my.id & *.supabase.co.",
      ];

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-bold flex items-center gap-2">
        <AlertTriangle className="h-5 w-5 text-destructive" /> Gagal Upload? Coba Ini
      </h2>
      <div className="grid gap-4 md:grid-cols-2">
        <GuideCard icon={<Camera className="h-5 w-5" />} title="Izin Kamera / Mikrofon Ditolak" steps={cam} />
        <GuideCard icon={<ImageIcon className="h-5 w-5" />} title="Ukuran File Terlalu Besar (>15MB)" steps={size} />
        <GuideCard icon={<Upload className="h-5 w-5" />} title="Format File Tidak Didukung" steps={fmt} />
        <GuideCard icon={<Send className="h-5 w-5" />} title="Upload Macet / Gagal Terkirim" steps={network} />
      </div>
      <Card className="p-4 text-sm space-y-1.5 border-destructive/30">
        <p className="font-semibold flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-destructive" /> Pesan error yang sering muncul</p>
        <p>• <b>"Tenggat tugas sudah lewat"</b> — tidak bisa lagi dikirim; hubungi guru untuk permintaan susulan lewat menu <i>Minta Tugas</i>.</p>
        <p>• <b>"Rekaman kosong"</b> — mikrofon tidak menangkap suara. Cek izin, coba rekam ulang lebih dekat ke mikrofon.</p>
        <p>• <b>"Upload rekaman/foto gagal"</b> — koneksi terputus; muat ulang halaman lalu kirim ulang.</p>
        <p>• <b>"Foto kosong / Ukuran maks 15 MB"</b> — pilih ulang atau kompres foto.</p>
      </Card>
    </section>
  );
}


const SISWA_FEATURES = [
  { title: "Tugas / Misi", desc: "Lihat semua tugas aktif, kirim jawaban (foto/rekaman/link/kuis), lacak tenggat waktu." },
  { title: "Permintaan Tugas", desc: "Ajukan tugas personal ke guru bila kamu ingin tantangan tambahan." },
  { title: "Kegiatan", desc: "Kalender bulanan berisi event, hari raya, & libur nasional." },
  { title: "Papan Pengumuman", desc: "Lihat pengumuman dari guru & beri reaksi/komentar." },
  { title: "Nilai & Badge", desc: "Pantau XP, coin, lencana, dan riwayat pengumpulan." },
  { title: "Mutaba'ah", desc: "Rekap hafalan Tahfidz mingguan." },
];

const GURU_FEATURES = [
  { title: "Kelas & Mapel", desc: "Kelola daftar kelas, mapel yang diampu, dan siswa di dalamnya." },
  { title: "Tugas & Bank Soal", desc: "Buat tugas (foto/audio/link/kuis), edit metadata, dan pantau pengumpul." },
  { title: "Permintaan Tugas", desc: "Balas & konversi permintaan personal siswa menjadi tugas resmi." },
  { title: "Jurnal & RPP", desc: "Catat jurnal harian dan RPP pekanan; ikut tercadangkan ke Spreadsheet." },
  { title: "Kegiatan", desc: "Rencanakan event; siswa bisa memantau via kalender. Ekspor ke Google Calendar via URL langganan." },
  { title: "Papan Pengumuman", desc: "Sebar pengumuman ke kelas, lihat reaksi & feedback siswa." },
];

const CHECKLIST_GROUPS: { size: string; label: string; hint: string; items: string[] }[] = [
  {
    size: "sm",
    label: "Layar Kecil (HP ≤ 480px)",
    hint: "Uji di HP kecil atau DevTools 360×640 / 375×667",
    items: [
      "Hero dashboard tidak terpotong; nama & Level XP terbaca penuh.",
      "Tombol 'Tugas & Latihan' pada hero terlihat dan bisa diketuk.",
      "Kartu statistik (Level, Coin, Misi, Rank) tersusun rapi tanpa overflow horizontal.",
      "Kartu Misi Aktif: ikon, judul, dan badge XP sejajar; judul panjang tidak menutupi badge.",
      "Halaman /siswa/tugas: judul tugas & status pill tetap terlihat, tidak keluar layar.",
      "Dialog kirim tugas (foto/rekaman/kuis) bisa di-scroll penuh sampai tombol Kirim.",
      "Tidak ada scrollbar horizontal di seluruh halaman.",
    ],
  },
  {
    size: "md",
    label: "Layar Sedang (Tablet 481–1024px)",
    hint: "Uji di tablet atau DevTools 768×1024",
    items: [
      "Grid menu siswa menampilkan 2 kolom rapi tanpa kartu terpotong.",
      "Kartu Misi Aktif & Leaderboard sejajar dengan proporsi seimbang.",
      "Halaman Tugas: QuestCard & QuizCard menampilkan info lengkap (kelas, tenggat, XP).",
      "Dialog kirim tugas muncul di tengah dengan lebar nyaman, tombol aksi terlihat.",
      "Tombol perangkat di sidebar/topbar dapat diakses tanpa menutup konten utama.",
    ],
  },
  {
    size: "lg",
    label: "Layar Besar (Laptop/Desktop ≥ 1025px)",
    hint: "Uji di laptop 1280×800 atau lebih",
    items: [
      "Hero menampilkan avatar karakter di sisi kanan tanpa menabrak teks.",
      "Grid menu siswa menampilkan 3–4 kolom dengan spasi konsisten.",
      "Section Misi Aktif (2/3) & Leaderboard (1/3) berdampingan dengan tinggi seimbang.",
      "Halaman Tugas: daftar tab (Tugas / Kuis / Permintaan) terlihat semua tanpa scroll horizontal.",
      "Dialog tugas tetap max-w-lg dan tidak terlalu lebar; semua tombol terlihat tanpa scroll.",
    ],
  },
];

function ResponsiveChecklist() {
  const STORAGE_KEY = "pelajaranku-responsive-checklist";
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setChecked(JSON.parse(raw));
    } catch {}
  }, []);
  const toggle = (key: string) => {
    setChecked((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  };
  const reset = () => {
    setChecked({});
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
  };
  const total = CHECKLIST_GROUPS.reduce((n, g) => n + g.items.length, 0);
  const done = Object.values(checked).filter(Boolean).length;

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 text-primary-ink" /> Checklist Uji Tampilan Dashboard Siswa
        </h2>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="rounded-full bg-primary/10 px-2 py-0.5 font-display font-bold text-primary-ink">{done}/{total}</span>
          <Button size="sm" variant="ghost" onClick={reset}>Reset</Button>
        </div>
      </div>
      <p className="text-sm text-muted-foreground">
        Pakai daftar ini setiap kali ada perubahan tampilan: buka dashboard siswa & halaman Tugas/Latihan pada tiga ukuran layar berikut,
        lalu centang setelah verifikasi. Progres tersimpan di perangkat.
      </p>
      <div className="grid gap-3 lg:grid-cols-3">
        {CHECKLIST_GROUPS.map((g) => (
          <Card key={g.size} className="p-4 space-y-3">
            <div>
              <div className="font-semibold">{g.label}</div>
              <div className="text-xs text-muted-foreground">{g.hint}</div>
            </div>
            <ul className="space-y-2">
              {g.items.map((it, idx) => {
                const key = `${g.size}-${idx}`;
                const isDone = !!checked[key];
                return (
                  <li key={key}>
                    <label className="flex items-start gap-2 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        className="mt-0.5 h-4 w-4 shrink-0 accent-primary"
                        checked={isDone}
                        onChange={() => toggle(key)}
                      />
                      <span className={isDone ? "line-through text-muted-foreground" : ""}>{it}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </Card>
        ))}
      </div>
      <Card className="p-3 text-xs text-muted-foreground">
        Tip: di Chrome/Edge tekan <b>F12</b> → ikon <i>Toggle device toolbar</i> untuk simulasi ukuran layar.
        Di aplikasi ini, gunakan tombol perangkat (HP/Tablet/Desktop) di atas preview untuk uji cepat.
      </Card>
    </section>
  );
}
