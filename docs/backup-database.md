# Backup database mingguan

Workflow: `.github/workflows/backup-db.yml` (setiap Senin 03:00 WIB; manual lewat tab **Actions → Backup database mingguan → Run workflow**).

Isi: skema `public` (semua data aplikasi) dan `auth` (akun & kata sandi ter-hash). Foto/rekaman suara di Storage tidak ikut.
Hasil: artifact privat repo, disimpan 90 hari.

## Secret GitHub yang dibutuhkan (Settings → Secrets and variables → Actions)
- `SUPABASE_DB_URL` — Connection string **Session pooler** (Supabase → Connect → Session pooler), dengan kata sandi database sudah terisi.
- `BACKUP_PASSPHRASE` (opsional, disarankan) — kata sandi untuk mengenkripsi file backup (AES256). Simpan di tempat aman; tanpa ini file tidak bisa dibuka.

## Memulihkan
1. Unduh artifact, ekstrak.
2. Jika terenkripsi: `gpg --decrypt pelajaranku-XXXX.sql.gz.gpg > pelajaranku.sql.gz`
3. `gunzip pelajaranku.sql.gz` lalu `psql "<URL database tujuan>" -f pelajaranku.sql`

Catatan: jadwal GitHub hanya berjalan dari *default branch* repo. Pastikan default branch = `mandiri-tanpa-lovable`.
