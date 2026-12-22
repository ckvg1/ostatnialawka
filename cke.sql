create table if not exists public.cke_tasks (
  id text primary key, sort serial, level text not null check (level in ('P','R')),
  category text not null, source text not null, question text not null,
  options jsonb, hint text, points int not null check (points between 10 and 400),
  answers text[] not null  -- małe litery, bez spacji, kropka zamiast przecinka
);
create table if not exists public.cke_attempts (
  user_id uuid references auth.users on delete cascade,
  task_id text references public.cke_tasks on delete cascade,
  correct boolean not null default false, tries int not null default 0,
  primary key (user_id, task_id)
);
alter table public.cke_tasks enable row level security;
alter table public.cke_attempts enable row level security;
create policy cke_read on public.cke_tasks for select using (true);
create policy cke_own on public.cke_attempts for select using (auth.uid() = user_id);
-- kolumna answers jest niewidoczna dla przeglądarki
revoke all on public.cke_tasks, public.cke_attempts from anon, authenticated;
grant select (id,sort,level,category,source,question,options,hint,points) on public.cke_tasks to anon, authenticated;
grant select on public.cke_attempts to authenticated;

create or replace function public.submit_cke(p_task text, p_answer text)
returns json language plpgsql security definer set search_path = public as $$
declare t cke_tasks; a cke_attempts; ok boolean;
begin
  if auth.uid() is null then raise exception 'Zaloguj się'; end if;
  select * into strict t from cke_tasks where id = p_task;
  insert into cke_attempts (user_id, task_id) values (auth.uid(), p_task) on conflict do nothing;
  select * into a from cke_attempts where user_id = auth.uid() and task_id = p_task for update;
  if a.correct then return json_build_object('correct', true, 'awarded', 0); end if;
  if t.options is not null and a.tries > 0 then return json_build_object('correct', false, 'awarded', 0); end if;
  ok := replace(replace(lower(p_answer), ' ', ''), ',', '.') = any(t.answers);
  update cke_attempts set correct = ok, tries = tries + 1 where user_id = auth.uid() and task_id = p_task;
  if ok then perform record_solve(p_puzzle_id => 'cke-' || p_task, p_points => t.points); end if;
  return json_build_object('correct', ok, 'awarded', case when ok then t.points else 0 end);
end $$;
revoke execute on function public.submit_cke(text,text) from public, anon;
grant execute on function public.submit_cke(text,text) to authenticated;

insert into public.cke_tasks (id,level,category,source,question,options,hint,points,answers)
select id, lvl, cat, 'CKE, matura z matematyki, maj 2025, poziom ' || case lvl when 'P' then 'podstawowy' else 'rozszerzony' end || ', zad. ' || nr,
       q, opt::jsonb, hint, pts, ans::text[]
from (values
('p1','P','Liczby i potęgi','1','Liczba (√32 − √2)² jest równa','["16","18","30","34"]',null,20,'{b}'),
('p2','P','Liczby i potęgi','2','Liczba (5¹² + 5¹³ + 5¹⁴) / 5¹² jest równa','["30","31","5¹²","5²⁷"]',null,20,'{b}'),
('p3','P','Logarytmy','3','Liczba log₃108 − 2·log₃2 jest równa','["3","9","log₃104","2·log₃54"]',null,20,'{a}'),
('p4','P','Algebra','4','Dla każdej liczby rzeczywistej x wyrażenie (3x + 2)² − (2x − 3)² jest równe','["5x² − 5","5x² + 13","5x² + 24x − 5","5x² + 24x − 13"]',null,20,'{c}'),
('p9','P','Algebra','9','Na projekty zespołów A i B wydzielono łącznie 1 200 000 zł. W pierwszym półroczu wykorzystano razem 146 700 zł: zespół A zużył 13% swoich środków, a zespół B 11% swoich. Oblicz kwotę przyznaną zespołowi A.',null,'Kwota w zł',40,'{735000,735000zł}'),
('p15','P','Ciągi','15','Wyznacz m, dla którego ciąg (2m + 11, m² + 3, 5 − m) jest arytmetyczny i malejący.',null,'m =',60,'{2.5,5/2}'),
('p27','P','Kombinatoryka','27','Ile jest trzycyfrowych liczb naturalnych nieparzystych, w których zapisie cyfra 0 występuje dokładnie raz?','["45","50","54","81"]',null,20,'{a}'),
('p29','P','Statystyka','29','Średnia arytmetyczna liczb 1, 2, 3, 4, 5, x, y jest równa 3. Suma x + y jest równa','["4","5","6","7"]',null,20,'{c}'),
('r1','R','Funkcja wykładnicza','1','Liczebność bakterii to N(t) = N₀·kᵗ (t w godzinach). Na początku było ich 10 000, a po 2 godzinach 15 625. O ile procent rosła liczebność w ciągu każdej godziny?',null,'Liczba procent',60,'{25,25%}'),
('r3','R','Planimetria','3','W trójkącie równobocznym ABC punkt D leży na boku BC. Stosunek pola ABD do pola ADC jest równy (√3 − 1)/2. Oblicz miarę kąta DAC.',null,'Kąt w stopniach',90,'{45,45°}'),
('r4','R','Prawdopodobieństwo','4','Rzucamy cztery razy kostką. Oblicz prawdopodobieństwo, że wypadła co najmniej jedna szóstka, pod warunkiem że wypadły dokładnie dwie piątki.',null,'np. 1/2',90,'{9/25,0.36}'),
('r12','R','Optymalizacja','12.2','Objętość stożka to V(h) = (π/3)·25h³/(h² − 25), h > 5. Dla jakiej wysokości h objętość jest najmniejsza?',null,'np. 2√5 lub 2sqrt5',120,'{5√3,5sqrt3,5sqrt(3),√75}')
) v(id,lvl,cat,nr,q,opt,hint,pts,ans)
on conflict (id) do nothing;
