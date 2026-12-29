-- Run on staging after the returns migration. Requires three verified test users with no wallet. Changes nothing.
begin;
do $$
declare i uuid[]; r jsonb; t date := (now() at time zone 'Africa/Lagos')::date; n jsonb;
begin
  select array_agg(id) into i from (select u.id from auth.users u where u.email_confirmed_at is not null and u.deleted_at is null and u.banned_until is null
    and not exists(select from campus_wallet.accounts a where a.owner=u.id) order by u.created_at limit 3) q;
  if coalesce(cardinality(i),0)<>3 then raise exception 'need three verified test accounts'; end if;
  delete from campus_play.days; delete from campus_wallet.transfers; delete from campus_wallet.accounts;
  insert into campus_wallet.accounts(owner,handle) values(i[1],'back_ada'),(i[2],'back_bola'),(i[3],'back_ife');
  -- Counting began 12 days ago. Ada joined 10 days ago, Bola 4 days ago, Ife yesterday.
  update auth.users set created_at=now()-interval '10 days' where id=i[1];
  update auth.users set created_at=now()-interval '4 days' where id=i[2];
  update auth.users set created_at=now()-interval '1 day' where id=i[3];
  insert into campus_play.days(owner,day,seconds) values(i[1],t-12,5),(i[1],t-9,60),(i[1],t-6,60),(i[2],t-4,60),(i[2],t,60),(i[3],t,60);
  r := campus_admin.stats()->'returns';
  if r->'after' <> '[{"days":1,"of":2,"back":1},{"days":3,"of":2,"back":1},{"days":7,"of":1,"back":0}]'::jsonb then raise exception 'numbers %',r->'after'; end if;
  select x into n from jsonb_array_elements(r->'joined') x where x->>'day'=(t-10)::text; if n->'after'<>'{"1":1,"3":1,"7":0}'::jsonb then raise exception 'ada %',n; end if;
  -- Today is not over, so Ife is not judged yet.
  select x into n from jsonb_array_elements(r->'joined') x where x->>'day'=(t-1)::text; if n->'after'<>'null'::jsonb or (n->>'players')::int<>1 then raise exception 'ife %',n; end if;
  -- Someone who joined before the counting began says nothing about it.
  update auth.users set created_at=now()-interval '40 days' where id=i[1];
  if campus_admin.returns()->'after'->0->>'of'<>'1' then raise exception 'judged too early'; end if;
  if has_function_privilege('anon','campus_admin.returns()','execute') or has_function_privilege('authenticated','campus_admin.stats()','execute') or has_function_privilege('anon','campus_admin.numbers()','execute') then raise exception 'open door'; end if;
end $$;
rollback;
