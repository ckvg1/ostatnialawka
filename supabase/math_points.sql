-- Jednorazowo: Supabase → SQL Editor → wklej → Run.
-- record_solve dostaje drugi argument z punktami (domyślnie 100, jak dotychczas).
-- Wynik z przeglądarki jest obcinany do 10–400, więc nie da się wpisać sobie tysięcy.

drop function if exists public.record_solve(text);

create or replace function public.record_solve(
  p_puzzle_id text,
  p_points int default 100
) returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_points int;
begin
  if auth.uid() is null then
    return;
  end if;
  if p_puzzle_id is null or length(btrim(p_puzzle_id)) = 0 or length(p_puzzle_id) > 80 then
    return;
  end if;
  if exists (
    select 1
    from profiles
    where id = auth.uid()
      and coalesce(solved_ids, '[]'::jsonb) ? p_puzzle_id
  ) then
    return;
  end if;

  v_points := least(400, greatest(10, coalesce(p_points, 100)));

  insert into solves (user_id, puzzle_id, points)
  values (auth.uid(), p_puzzle_id, v_points)
  on conflict do nothing;

  if found then
    update profiles
    set points = coalesce(points, 0) + v_points,
        solved_count = coalesce(solved_count, 0) + 1,
        streak = coalesce(streak, 0) + 1,
        solved_ids = coalesce(solved_ids, '[]'::jsonb) || to_jsonb(p_puzzle_id),
        updated_at = now()
    where id = auth.uid();
  end if;
end $$;

revoke all on function public.record_solve(text, int) from public;
grant execute on function public.record_solve(text, int) to authenticated;
