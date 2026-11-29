-- 마을 게시판 소식에 댓글: 같은 마을 주민이면 누구나 달고, 글쓴이와 앞서 댓글 단 사람에게 알림이 간다.
create table public.news_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.news_posts (id) on delete cascade,
  author_id uuid references auth.users (id) on delete set null default auth.uid(),
  body text not null check (char_length(btrim(body)) between 1 and 300),
  created_at timestamptz not null default now()
);
create index news_comments_post on public.news_comments (post_id, created_at);

revoke all on public.news_comments from anon, authenticated, public;
grant select, delete on public.news_comments to authenticated;
grant insert (post_id, author_id, body) on public.news_comments to authenticated;

alter table public.news_comments enable row level security;
-- 글을 볼 수 있는(같은 마을) 사람만 댓글을 보고 단다. news_posts 의 행 수준 보안이 그대로 적용된다
create policy news_comments_select on public.news_comments for select to authenticated
  using (exists (select 1 from public.news_posts n where n.id = post_id));
create policy news_comments_insert on public.news_comments for insert to authenticated
  with check (author_id = (select auth.uid()) and exists (select 1 from public.news_posts n where n.id = post_id));
create policy news_comments_delete on public.news_comments for delete to authenticated
  using (author_id = (select auth.uid()) or exists (select 1 from public.news_posts n where n.id = post_id and public.is_village_admin(n.village_id)));

alter publication supabase_realtime add table public.news_comments;

alter table public.notifications drop constraint notifications_kind_check;
alter table public.notifications add constraint notifications_kind_check check (kind in (
  'postit', 'comment', 'chat_request', 'meeting',
  'gesture', 'gift', 'book_tip', 'journal_reaction', 'journal_comment', 'cheer', 'nudge',
  'moving_cake', 'moving_thanks', 'study_alarm', 'study_goal', 'award', 'postit_reply', 'news_comment'));

-- 새 댓글: 글쓴이와, 앞서 댓글을 단 다른 주민(마을 주민인 사람만)에게 알린다
create function public.notify_news_comment() returns trigger
language plpgsql security definer set search_path = '' as $$
declare p public.news_posts; r record;
begin
  select * into p from public.news_posts where id = new.post_id;
  if not found then return new; end if;
  for r in
    select distinct u from (
      select p.author_id as u
      union all select c.author_id from public.news_comments c where c.post_id = new.post_id
    ) t
    where u is not null and u is distinct from new.author_id
  loop
    if exists (select 1 from public.village_members m where m.village_id = p.village_id and m.user_id = r.u) then
      insert into public.notifications (user_id, village_id, actor_id, kind, room_owner_id, summary)
      values (r.u, p.village_id, new.author_id, 'news_comment', r.u, left(p.title, 60));
    end if;
  end loop;
  return new;
end $$;
revoke all on function public.notify_news_comment() from public, anon, authenticated;
create trigger news_comment_notify after insert on public.news_comments for each row execute function public.notify_news_comment();
