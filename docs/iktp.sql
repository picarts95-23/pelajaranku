-- Fase 5b — IKTP (Indikator Ketercapaian Tujuan Pembelajaran) per TP
-- Aman dijalankan berulang. Data TP lama tidak berubah (indikator awal = kosong).
alter table public.learning_objectives
  add column if not exists indicators text[] not null default '{}';
