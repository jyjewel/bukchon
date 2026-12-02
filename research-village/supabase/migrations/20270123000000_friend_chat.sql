-- 친구(링크·QR로 맺은 사이)끼리는 마을이 달라도 대화를 신청할 수 있다. 상대는 알림으로 받고 수락·거절한다.
-- 같은 마을 주민 사이의 신청(request_chat)과 달리 '책상에 나와 있어야' 하는 조건은 없다. 이미 진행 중인 대화가 있으면 그대로 돌려준다.
create function public.request_chat_friend(p_target uuid) returns public.conversations
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := public.require_user(); v_row public.conversations; v_village uuid;
begin
  if p_target = v_uid then raise exception 'invalid_target'; end if;
  if not public.are_friends(v_uid, p_target) then raise exception 'not_friend'; end if;
  select * into v_row from public.conversations
    where status in ('pending', 'active')
      and ((user_a = v_uid and user_b = p_target) or (user_a = p_target and user_b = v_uid))
    order by updated_at desc limit 1;
  if found then return v_row; end if;
  v_village := public._notify_village(p_target, v_uid);
  if v_village is null then raise exception 'not_friend'; end if;
  insert into public.conversations (village_id, user_a, user_b) values (v_village, v_uid, p_target) returning * into v_row;
  insert into public.notifications (user_id, village_id, actor_id, kind, room_owner_id, summary)
    values (p_target, v_village, v_uid, 'chat_request', p_target, '');
  return v_row;
end $$;
revoke all on function public.request_chat_friend(uuid) from public, anon;
grant execute on function public.request_chat_friend(uuid) to authenticated;
