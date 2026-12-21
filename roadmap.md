# Roadmap

- [x] Tambahkan tujuh tema melalui ikon palet dekat bahasa; pertahankan Ungu dan simpan pilihan perangkat sebelum tampilan muncul.
- [x] Sesuaikan warna seluruh halaman; uji tujuh tema, penyimpanan, dan kontras di 360/768/1280px pada halaman utama dan dashboard guru, serta tema Ceria/gelap pada rekap/presensi/daftar siswa. Akun siswa dan admin belum diuji langsung karena sesi tersedia adalah guru.

- [ ] Rapikan halaman utama, dashboard, dan komponen fitur bersama untuk ponsel, tablet, dan desktop; keterangan panjang di ponsel ringkas dengan buka/tutup.
- [ ] Verifikasi halaman publik serta dashboard guru pada lebar ponsel, tablet, dan desktop tanpa konten terpotong atau meluber.

- [x] Lengkapi backup seluruh fitur guru ke spreadsheet yang sudah ada dalam 41 tab; baca semua halaman data (termasuk 1.220 presensi) dan verifikasi isi melalui Google Sheets.

- [x] Create assignments directly from student requests and edit linked assignments.
- [x] Verify request creation, saved assignment edits and phone-width controls.

- [x] Repair shared mobile layouts, navigation, tabs and dialogs for iPhone and Android.
- [x] Verify signed-in teacher pages and public pages at narrow phone widths and desktop (Chromium and WebKit, 320/390/412px and desktop).

- [x] Copy grade recap into the existing teacher spreadsheet and make subsequent exports reuse that file.
- [x] Include grade recap in recurring teacher backup and verify readback through signed-in teacher sync and Google Sheets.

- [x] Add per-question points and time controls.
- [x] Separate stimulus and question text, with question images.
- [x] Improve student and teacher final-score/category breakdown.
- [x] Preserve compatibility with existing quizzes and verify all flows.
- [x] Let teachers arrange question numbers before sharing ordinary or interactive quizzes.
- [x] Resume an interrupted interactive quiz without an expired timer skipping or submitting it.
- [x] Refresh the student quiz card immediately after an interactive submission.
- [x] Audit current runtime errors and signed-in teacher workflows; repair verified defects.
- [x] Verify role redirects, affected workflows, and package security update.
- [x] Verify student dashboard, class ranking, task history/deadlines and sign-out; fix confirmed errors.
- [x] Verify admin dashboard, archive/restore, destructive-action confirmation and sign-out; fix confirmed errors.
- [ ] Verify a new student submission end-to-end — blocked: Kanaya has no active assignment or quiz; existing deadlines must not be changed for testing.
- [x] Latihan AI ala Astra: generator soal (siswa & guru), tutor interaktif dengan petunjuk & pembahasan, simpan ke bank soal.

- [ ] Resize database to Micro (ci_micro) and verify health — blocked: hosted database is paused because workspace Cloud credits are exhausted.
- [x] TP draft AI also on Gemini
- [x] Generate AI practice quizzes with Gemini via own GOOGLE_API_KEY (no Lovable credits)
- [x] Unify Rekap Nilai and Rekap TP around per-student TP grades with compact controls.
- [x] Apply AI practice schema for additional grades and automatic journal triggers.
- [ ] Verify a newly completed AI practice saves its additional grade and automatic student-journal entry end to end — blocked: needs an enrolled student test account; the owner session has teacher menus.
- [x] Rekap catatan perkembangan siswa dari Latihan AI dan nilai lain di Dokumen Pembelajaran.
- [x] Edit manual rekap nilai per siswa dan TP dari Dokumen Pembelajaran/Rekap.
- [x] Sediakan catatan deskripsi rapor dari akumulasi penilaian dan TP di Dokumen Pembelajaran.
- [ ] Verify teacher UI save/readback for progress records — blocked: automatic session is admin; do not select another user's teacher account without confirmation.
- [x] Add mixed interactive Literacy question forms to AI Practice: single choice, complex multiple choice, and true/false statement tables.
- [x] Verify Gemini generation and completion of all three forms on desktop and 390px mobile; validate scoring and saved answer payloads with automated tests.
