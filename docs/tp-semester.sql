-- TP per semester: tandai tiap TP untuk Semester 1, Semester 2, atau keduanya.
-- Kosong (null) = berlaku untuk semua semester. TP lama otomatis tetap tampil di semua semester.
alter table public.learning_objectives add column if not exists semester text;
