-- ============================================================
-- SEMESTER 1 / SEMESTER 2  (jalankan di Supabase SQL Editor)
-- Tidak ada data yang dihapus. Semua kelas lama otomatis menjadi "Semester 1".
-- ============================================================

-- LANGKAH A (aman): kolom semester pada kelas
alter table public.classes add column if not exists semester text not null default 'Semester 1';
create index if not exists classes_semester_idx on public.classes (semester);

-- LANGKAH B: fungsi "mulai semester baru"
-- Menyalin tiap kelas dari p_dari ke semester baru (nama, mapel, tahun ajaran, kode kelas baru)
-- dan mendaftarkan siswa yang sama. Tugas, nilai, absensi, TP, dll. TIDAK disalin, jadi mulai dari 0.
-- Kelas yang sudah pernah disalin dilewati (aman dijalankan ulang).
create or replace function public.mulai_semester_baru(p_label text default 'Semester 2', p_dari text default 'Semester 1')
returns table(kelas text, siswa_didaftarkan int)
language plpgsql security definer set search_path = public as $$
declare
  k record;
  baru uuid;
  n int;
begin
  for k in select * from public.classes where semester = p_dari loop
    if exists (select 1 from public.classes c where c.teacher_id = k.teacher_id and c.name = k.name and c.semester = p_label) then
      continue;
    end if;
    insert into public.classes (teacher_id, name, code, subject, subjects, academic_year, description, semester)
    values (k.teacher_id, k.name, upper(substr(md5(random()::text || clock_timestamp()::text || k.id::text), 1, 6)),
            k.subject, k.subjects, k.academic_year, k.description, p_label)
    returning id into baru;
    insert into public.class_enrollments (class_id, student_id)
      select baru, e.student_id from public.class_enrollments e where e.class_id = k.id
      on conflict do nothing;
    get diagnostics n = row_count;
    kelas := k.name; siswa_didaftarkan := n;
    return next;
  end loop;
end $$;
revoke all on function public.mulai_semester_baru(text, text) from public, anon, authenticated;

-- LANGKAH C (jalankan SAAT Semester 2 akan dimulai, bukan sekarang bila belum siap):
-- select * from public.mulai_semester_baru('Semester 2', 'Semester 1');
