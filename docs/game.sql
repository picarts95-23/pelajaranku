-- Fase 5c — Game: poin game, peringkat, badge juara per mapel
-- Aman dijalankan berulang. Jalankan seluruhnya di Supabase → SQL Editor.

create table if not exists public.game_scores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject text not null,
  mode text not null,
  topic text not null default 'all',
  difficulty int not null default 0,
  level int,
  stars int,
  correct int not null default 0,
  total int not null default 0,
  points int not null default 0 check (points >= 0 and points <= 200),
  created_at timestamptz not null default now()
);
create index if not exists game_scores_user_idx on public.game_scores (user_id, subject);
create index if not exists game_scores_subject_idx on public.game_scores (subject, user_id);

alter table public.game_scores enable row level security;
grant select on public.game_scores to authenticated;
grant all on public.game_scores to service_role;
drop policy if exists "Own game scores" on public.game_scores;
create policy "Own game scores" on public.game_scores for select to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(), 'guru'));
-- Tidak ada policy INSERT: skor hanya masuk lewat fungsi submit_game_score di bawah.

-- Simpan skor satu permainan. Batas: 200 poin/permainan dan 600 poin per mapel per hari
-- (agar tidak bisa "ngebut" mengejar peringkat dengan mengulang game yang sama).
create or replace function public.submit_game_score(
  p_subject text, p_mode text, p_topic text, p_difficulty int,
  p_level int, p_stars int, p_correct int, p_total int, p_points int
) returns int
language plpgsql security definer set search_path = public as $$
declare
  v_today int;
  v_award int;
begin
  if auth.uid() is null then raise exception 'Harus login'; end if;
  select coalesce(sum(points), 0) into v_today
    from public.game_scores
   where user_id = auth.uid() and subject = p_subject
     and (created_at at time zone 'Asia/Pontianak')::date = (now() at time zone 'Asia/Pontianak')::date;
  v_award := greatest(0, least(coalesce(p_points, 0), 200, 600 - v_today));
  insert into public.game_scores (user_id, subject, mode, topic, difficulty, level, stars, correct, total, points)
  values (auth.uid(), p_subject, p_mode, coalesce(p_topic, 'all'), coalesce(p_difficulty, 0), p_level, p_stars,
          greatest(0, coalesce(p_correct, 0)), greatest(0, coalesce(p_total, 0)), v_award);
  return v_award;
end $$;
grant execute on function public.submit_game_score(text, text, text, int, int, int, int, int, int) to authenticated;

-- Peringkat siswa. p_subject null = semua mapel (juara umum).
create or replace function public.game_leaderboard(p_subject text default null)
returns table (rank bigint, user_id uuid, full_name text, avatar_url text, character_key text,
               total_points bigint, plays bigint)
language sql stable security definer set search_path = public as $$
  select rank() over (order by sum(g.points) desc) as rank,
         g.user_id, p.full_name, p.avatar_url, p.character_key,
         sum(g.points)::bigint as total_points, count(*)::bigint as plays
    from public.game_scores g
    join public.profiles p on p.id = g.user_id
   where public.has_role(g.user_id, 'siswa')
     and (p_subject is null or g.subject = p_subject)
   group by g.user_id, p.full_name, p.avatar_url, p.character_key
  having sum(g.points) > 0
   order by total_points desc
   limit 100;
$$;
grant execute on function public.game_leaderboard(text) to authenticated;

-- Badge juara milik pengguna yang sedang login: peringkat 1-3 per mapel + juara umum.
create or replace function public.game_my_badges()
returns table (subject text, rank bigint, total_points bigint)
language plpgsql stable security definer set search_path = public as $$
declare s text;
begin
  for s in select distinct g.subject from public.game_scores g loop
    return query select s, l.rank, l.total_points from public.game_leaderboard(s) l
      where l.user_id = auth.uid() and l.rank <= 3;
  end loop;
  return query select '*'::text, l.rank, l.total_points from public.game_leaderboard(null) l
    where l.user_id = auth.uid() and l.rank <= 3;
end $$;
grant execute on function public.game_my_badges() to authenticated;
