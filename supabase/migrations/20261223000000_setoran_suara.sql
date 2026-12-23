-- Setoran suara Mutaba'ah: siswa merekam bacaan, guru menilai, rekaman dihapus otomatis.

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('setoran-suara', 'setoran-suara', false, 3145728,
        ARRAY['audio/webm','audio/mp4','audio/ogg','audio/mpeg','audio/x-m4a','audio/aac'])
ON CONFLICT (id) DO UPDATE SET public = false, file_size_limit = 3145728,
  allowed_mime_types = ARRAY['audio/webm','audio/mp4','audio/ogg','audio/mpeg','audio/x-m4a','audio/aac'];

CREATE TABLE IF NOT EXISTS public.tahfidz_setoran (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  teacher_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  class_id uuid NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  session_type text NOT NULL DEFAULT 'ziyadah',
  surah text,
  ayat_from integer,
  ayat_to integer,
  iqro_jilid integer,
  iqro_page integer,
  student_note text,
  audio_path text,
  duration_seconds integer,
  status text NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted','graded')),
  mutabaah_id uuid REFERENCES public.tahfidz_mutabaah(id) ON DELETE SET NULL,
  feedback text,
  graded_at timestamptz,
  -- Rekaman tak dinilai tetap dihapus otomatis setelah 60 hari; saat dinilai diganti 15/30 hari.
  audio_expires_at timestamptz NOT NULL DEFAULT (now() + interval '60 days'),
  audio_deleted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS tahfidz_setoran_teacher_idx ON public.tahfidz_setoran (teacher_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS tahfidz_setoran_student_idx ON public.tahfidz_setoran (student_id, created_at DESC);
CREATE INDEX IF NOT EXISTS tahfidz_setoran_expiry_idx ON public.tahfidz_setoran (audio_expires_at) WHERE audio_path IS NOT NULL;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.tahfidz_setoran TO authenticated;
GRANT ALL ON public.tahfidz_setoran TO service_role;
ALTER TABLE public.tahfidz_setoran ENABLE ROW LEVEL SECURITY;

-- Siswa: setor hanya ke guru pemilik kelas yang ia ikuti.
DROP POLICY IF EXISTS "Siswa setor sendiri" ON public.tahfidz_setoran;
CREATE POLICY "Siswa setor sendiri" ON public.tahfidz_setoran FOR INSERT TO authenticated
  WITH CHECK (
    student_id = auth.uid() AND status = 'submitted' AND mutabaah_id IS NULL
    AND EXISTS (
      SELECT 1 FROM public.class_enrollments e
      JOIN public.classes c ON c.id = e.class_id
      WHERE e.class_id = tahfidz_setoran.class_id AND e.student_id = auth.uid()
        AND c.teacher_id = tahfidz_setoran.teacher_id
    )
  );

DROP POLICY IF EXISTS "Siswa lihat setoran sendiri" ON public.tahfidz_setoran;
CREATE POLICY "Siswa lihat setoran sendiri" ON public.tahfidz_setoran FOR SELECT TO authenticated
  USING (student_id = auth.uid());

DROP POLICY IF EXISTS "Siswa hapus setoran belum dinilai" ON public.tahfidz_setoran;
CREATE POLICY "Siswa hapus setoran belum dinilai" ON public.tahfidz_setoran FOR DELETE TO authenticated
  USING (student_id = auth.uid() AND status = 'submitted');

DROP POLICY IF EXISTS "Guru kelola setoran kelasnya" ON public.tahfidz_setoran;
CREATE POLICY "Guru kelola setoran kelasnya" ON public.tahfidz_setoran FOR ALL TO authenticated
  USING (teacher_id = auth.uid() AND public.has_role(auth.uid(), 'guru'))
  WITH CHECK (teacher_id = auth.uid() AND public.has_role(auth.uid(), 'guru'));

-- Storage: siswa unggah/hapus di folder sendiri; guru memutar rekaman setoran yang ditujukan kepadanya.
DROP POLICY IF EXISTS "Setoran siswa upload" ON storage.objects;
CREATE POLICY "Setoran siswa upload" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'setoran-suara' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "Setoran siswa hapus" ON storage.objects;
CREATE POLICY "Setoran siswa hapus" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'setoran-suara' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "Setoran pemilik atau guru baca" ON storage.objects;
CREATE POLICY "Setoran pemilik atau guru baca" ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'setoran-suara'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR EXISTS (
        SELECT 1 FROM public.tahfidz_setoran s
        WHERE s.audio_path = objects.name AND s.teacher_id = auth.uid()
      )
    )
  );
