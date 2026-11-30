-- 마을 경사(수상식·졸업식): 정해진 날 마을 주민이 모두 광장에 모이고, 처음 들어온 사람은 시루떡과 막걸리를 받는다.
-- 주인공의 연구실 책상에는 일주일 동안 꽃다발과 축하 메시지가 놓인다. 행사는 운영자가 한 줄 등록하면 열린다.
create table public.celebrations (
  id uuid primary key default gen_random_uuid(),
  village_id uuid not null references public.villages (id) on delete cascade,
  honoree_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('award', 'graduation')),
  title text not null check (char_length(btrim(title)) between 1 and 60),
  message text not null default '' check (char_length(message) <= 200),
  starts_at timestamptz not null,
  ends_at timestamptz not null check (ends_at > starts_at),
  keepsake_until timestamptz not null check (keepsake_until >= ends_at),
  created_at timestamptz not null default now()
);
create index celebrations_village on public.celebrations (village_id, starts_at);
revoke all on public.celebrations from anon, authenticated, public;
grant select on public.celebrations to authenticated;
alter table public.celebrations enable row level security;
create policy celebrations_select on public.celebrations for select to authenticated
  using (public.is_village_member(village_id) or honoree_id = (select auth.uid()));

-- 누가 선물을 받았는지(한 사람이 한 번만)
create table public.celebration_claims (
  celebration_id uuid not null references public.celebrations (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  claimed_at timestamptz not null default now(),
  primary key (celebration_id, user_id)
);
revoke all on public.celebration_claims from anon, authenticated, public;
alter table public.celebration_claims enable row level security;

-- 행사 기간에 처음 들어온 마을 주민이 시루떡과 막걸리를 받는다(주인공이 마을에 돌리는 선물로 간식 상자에 도착한다)
create function public.claim_celebration(p_celebration uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := public.require_user(); c public.celebrations; v_rows integer; v_new boolean; v_note text;
begin
  select * into c from public.celebrations where id = p_celebration;
  if not found then raise exception 'no_celebration'; end if;
  if not exists (select 1 from public.village_members m where m.village_id = c.village_id and m.user_id = v_uid) then raise exception 'not_member'; end if;
  if now() < c.starts_at or now() >= c.ends_at then raise exception 'not_open'; end if;
  insert into public.celebration_claims (celebration_id, user_id) values (c.id, v_uid) on conflict do nothing;
  get diagnostics v_rows = row_count; v_new := v_rows > 0;
  if v_new and v_uid <> c.honoree_id then
    v_note := left(c.title || case c.kind when 'award' then ' 수상 기념' else ' 기념' end, 40);
    insert into public.gifts (from_user, to_user, kind, note) values
      (c.honoree_id, v_uid, 'siru', v_note), (c.honoree_id, v_uid, 'makgeolli', v_note);
  end if;
  return jsonb_build_object('claimed', v_new and v_uid <> c.honoree_id);
end $$;
revoke all on function public.claim_celebration(uuid) from public, anon;
grant execute on function public.claim_celebration(uuid) to authenticated;
