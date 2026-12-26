-- Fase 5a — Kategori kegiatan kalender (aman dijalankan berulang)
-- Jalankan seluruhnya di Supabase → SQL Editor.

alter table public.events add column if not exists category text not null default 'kelas';
alter table public.events drop constraint if exists events_category_check;
alter table public.events add constraint events_category_check
  check (category in ('umum','sekolah','kelas'));

-- Kegiatan umum & sekolah tidak terikat satu kelas
alter table public.events alter column class_id drop not null;

-- Data lama tetap "kelas" (default). Kegiatan umum/sekolah boleh dilihat semua pengguna login.
drop policy if exists "Everyone views general and school events" on public.events;
create policy "Everyone views general and school events" on public.events
  for select to authenticated
  using (category in ('umum','sekolah'));

-- Guru hanya boleh mengelola kegiatan miliknya (policy lama "Teacher manages events" tetap berlaku).
-- Pastikan kegiatan 'kelas' wajib punya class_id.
alter table public.events drop constraint if exists events_kelas_needs_class;
alter table public.events add constraint events_kelas_needs_class
  check (category <> 'kelas' or class_id is not null);
