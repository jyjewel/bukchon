-- 도서관 너구리: 공부 시계가 한 시간 쌓일 때마다 너구리가 와서 간식과 음료를 번갈아(간식 → 음료 → 간식 …) 하나 고르게 한다.
-- 도서관 창을 안 연 채 여러 시간이 지나도 한 번으로 합친다. 하루(오전 6시 기준)마다 새로 센다.
create table public.study_treats (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  given integer not null default 0 check (given >= 0),     -- 이미 처리한 공부 시간 수
  claims integer not null default 0 check (claims >= 0),   -- 받은 횟수(짝수 번째는 간식, 홀수 번째는 음료)
  primary key (user_id, day)
);
revoke all on public.study_treats from anon, authenticated, public;
alter table public.study_treats enable row level security;

-- 지금까지 쌓인 오늘의 공부 시간(초): 저장된 합계 + 지금 돌고 있는 시간
create function public._study_seconds_today(p_uid uuid) returns table (day date, seconds integer)
language plpgsql security definer set search_path = '' as $$
declare r public.study_clocks;
begin
  perform public._clock_roll(p_uid);
  select * into r from public.study_clocks where user_id = p_uid;
  return query select r.day, r.total_seconds + case when r.running_since is not null then greatest(0, floor(extract(epoch from (now() - r.running_since)))::int) else 0 end;
end $$;
revoke all on function public._study_seconds_today(uuid) from public, anon, authenticated;

-- 너구리가 올 때가 되었는지와, 이번에 간식인지 음료인지
create function public.raccoon_status() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := public.require_user(); v_day date; v_sec integer; v_hours integer; t public.study_treats;
begin
  select s.day, s.seconds into v_day, v_sec from public._study_seconds_today(v_uid) s;
  v_hours := v_sec / 3600;
  select * into t from public.study_treats where user_id = v_uid and day = v_day;
  return jsonb_build_object('due', v_hours > coalesce(t.given, 0), 'category', case when coalesce(t.claims, 0) % 2 = 0 then 'snack' else 'drink' end, 'hours', v_hours);
end $$;
revoke all on function public.raccoon_status() from public, anon;
grant execute on function public.raccoon_status() to authenticated;

-- 너구리가 가져온 것 중 하나를 고른다: 내 간식 상자에 들어간다(쌓인 시간은 한꺼번에 처리한다)
create function public.claim_raccoon_treat(p_kind text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := public.require_user(); v_day date; v_sec integer; v_hours integer; t public.study_treats; v_cat text;
  v_snacks text[] := array['bungeoppang', 'tangerine', 'mandu', 'cookie', 'buche', 'cheesecake', 'jerky', 'cupramen'];
  v_drinks text[] := array['vinchaud', 'ssanghwa', 'beer', 'espresso', 'americano', 'yuja', 'moonwalk', 'hibiscus'];
begin
  select s.day, s.seconds into v_day, v_sec from public._study_seconds_today(v_uid) s;
  v_hours := v_sec / 3600;
  insert into public.study_treats (user_id, day) values (v_uid, v_day) on conflict do nothing;
  select * into t from public.study_treats where user_id = v_uid and day = v_day for update;
  if v_hours <= t.given then raise exception 'not_due'; end if;
  v_cat := case when t.claims % 2 = 0 then 'snack' else 'drink' end;
  if not (p_kind = any (case v_cat when 'snack' then v_snacks else v_drinks end)) then raise exception 'bad_kind'; end if;
  insert into public.gifts (from_user, to_user, kind, note) values (v_uid, v_uid, p_kind, '🦝 너구리가 가져왔어요');
  update public.study_treats set given = v_hours, claims = claims + 1 where user_id = v_uid and day = v_day;
  return jsonb_build_object('kind', p_kind, 'category', v_cat);
end $$;
revoke all on function public.claim_raccoon_treat(text) from public, anon;
grant execute on function public.claim_raccoon_treat(text) to authenticated;

-- 너구리·산타가 가져온 것에는 보낸 사람의 한마디가 없으니 쪽지 보관함에는 넣지 않는다
create or replace function public.keep_gift_note(p_gift uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := public.require_user(); g public.gifts;
begin
  select * into g from public.gifts where id = p_gift and to_user = v_uid;
  if not found then raise exception 'no_gift'; end if;
  if btrim(g.note) = '' or g.note like '🎅%' or g.note like '🦝%' then raise exception 'no_note'; end if;
  insert into public.gift_notes (to_user, from_user, kind, note, created_at, gift_id)
    values (g.to_user, g.from_user, g.kind, left(btrim(g.note), 80), g.created_at, g.id)
    on conflict (gift_id) do nothing;
end $$;
