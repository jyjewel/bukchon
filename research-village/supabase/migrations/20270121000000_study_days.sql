-- 공부 달력: 도서관 시계의 하루 합계를 날짜별로 남긴다(하루는 한국 시각 오전 6시 기준). 방문한 이웃에게 보일지는 본인이 고른다.
alter table public.profiles add column show_study_calendar boolean not null default false;
grant update (show_study_calendar) on public.profiles to authenticated;

create table public.study_days (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  seconds integer not null check (seconds >= 0),
  primary key (user_id, day)
);
revoke all on public.study_days from anon, authenticated, public;
grant select on public.study_days to authenticated;
alter table public.study_days enable row level security;

create function public._shows_study_calendar(p_uid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select p.show_study_calendar from public.profiles p where p.id = p_uid), false);
$$;
revoke all on function public._shows_study_calendar(uuid) from public, anon;
grant execute on function public._shows_study_calendar(uuid) to authenticated;

-- 본인 것은 늘 보이고, 다른 사람 것은 그 사람이 공개했고 연구실을 볼 수 있는 사이(같은 마을·친구)일 때만 보인다
create policy study_days_select on public.study_days for select to authenticated
  using (user_id = (select auth.uid()) or (public.can_see_room(user_id) and public._shows_study_calendar(user_id)));

-- 시계의 합계가 바뀔 때마다 그날 기록을 갱신한다(줄어들지는 않는다)
create function public._study_day_record() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.total_seconds > 0 then
    insert into public.study_days (user_id, day, seconds) values (new.user_id, new.day, new.total_seconds)
    on conflict (user_id, day) do update set seconds = greatest(public.study_days.seconds, excluded.seconds);
  end if;
  return new;
end $$;
revoke all on function public._study_day_record() from public, anon, authenticated;
create trigger study_clock_record after insert or update of total_seconds, day on public.study_clocks
  for each row execute function public._study_day_record();

-- 지금까지 쌓인 오늘 합계는 바로 기록해 둔다
insert into public.study_days (user_id, day, seconds)
select user_id, day, total_seconds from public.study_clocks where total_seconds > 0
on conflict do nothing;
