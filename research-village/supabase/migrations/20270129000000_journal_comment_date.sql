-- 공개 일지 댓글 알림에 며칠의 일지인지 함께 담는다: 요약을 "날짜|본문"으로 (예전 알림은 본문만 있어 그대로 읽힌다)
create or replace function public.notify_journal_comment() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.notifications (user_id, village_id, actor_id, kind, room_owner_id, summary)
  select t.u, public._notify_village(t.u, new.author_id), new.author_id, 'journal_comment', new.owner_id, new.log_date::text || '|' || left(new.body, 60)
  from (select new.owner_id as u union select author_id from public.journal_comments where owner_id = new.owner_id and log_date = new.log_date) t
  where t.u <> new.author_id and public._notify_village(t.u, new.author_id) is not null;
  return new;
end;
$$;
