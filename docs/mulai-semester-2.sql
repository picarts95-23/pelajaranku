-- Mulai Semester 2 (jalankan SEKALI saat Semester 2 akan dimulai)
-- Menyalin tiap kelas Semester 1 menjadi kelas Semester 2 (kode kelas baru, siswa yang sama didaftarkan).
-- Tugas, nilai, absensi, TP, jurnal, dll. TIDAK disalin sehingga Semester 2 mulai dari 0.
-- Data Semester 1 tidak diubah atau dihapus. Aman dijalankan ulang (kelas yang sudah disalin dilewati).
select * from public.mulai_semester_baru('Semester 2', 'Semester 1');
