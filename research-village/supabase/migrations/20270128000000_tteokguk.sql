-- 새해 특식: 간식 메뉴의 부쉬드 노엘을 떡국으로 바꾼다(예전에 건넨 부쉬드 노엘 선물은 그대로 읽힌다)
alter table public.gifts drop constraint gifts_kind_check;
alter table public.gifts add constraint gifts_kind_check check (kind in (
  'coffee', 'americano', 'snack', 'tea', 'beer', 'siru', 'rainbow', 'songpyeon',
  'mochi', 'yakgwa', 'tangerine', 'apple', 'minishell', 'haribo', 'makgeolli',
  'cocoa', 'gingerbread', 'stollen', 'xmascake',
  'vanillalatte', 'cappuccino', 'bungeoppang', 'cupbokki',
  'vinchaud', 'warmmilk', 'cookie', 'buche',
  'ssanghwa', 'espresso', 'yuja', 'moonwalk', 'hibiscus', 'mandu', 'cheesecake', 'jerky', 'cupramen', 'strawshake', 'gimbap', 'tteokguk'));

create or replace function public.claim_raccoon_treat(p_kind text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := public.require_user(); v_day date; v_sec integer; v_hours integer; t public.study_treats; v_cat text;
  v_snacks text[] := array['bungeoppang', 'tangerine', 'mandu', 'cookie', 'tteokguk', 'cheesecake', 'jerky', 'cupramen', 'gimbap'];
  v_drinks text[] := array['vinchaud', 'ssanghwa', 'beer', 'espresso', 'americano', 'yuja', 'moonwalk', 'hibiscus', 'strawshake'];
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
