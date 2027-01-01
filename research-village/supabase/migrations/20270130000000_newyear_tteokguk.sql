-- 새해(1/1, 한국 날짜) 하루만 광장의 너구리가 떡국을 나눠 준다. 한 사람이 하루에 한 그릇, 내 간식 상자로 들어간다.
create or replace function public.claim_newyear_tteokguk() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := public.require_user(); v_kst timestamp := (now() at time zone 'Asia/Seoul');
begin
  if extract(month from v_kst) <> 1 or extract(day from v_kst) <> 1 then raise exception 'not_today'; end if;
  if exists (select 1 from public.gifts where from_user = v_uid and to_user = v_uid and kind = 'tteokguk' and note = '🦝 새해 떡국'
             and (created_at at time zone 'Asia/Seoul')::date = v_kst::date) then raise exception 'already'; end if;
  insert into public.gifts (from_user, to_user, kind, note) values (v_uid, v_uid, 'tteokguk', '🦝 새해 떡국');
  return jsonb_build_object('kind', 'tteokguk');
end $$;
revoke all on function public.claim_newyear_tteokguk() from public, anon;
grant execute on function public.claim_newyear_tteokguk() to authenticated;
