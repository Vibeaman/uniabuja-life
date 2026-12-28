-- Run on staging after the second student migration. Requires one verified test user with no wallet. Changes nothing.
begin;
do $$
declare u uuid; r jsonb; c bigint := 20000;
begin
  select x.id into u from auth.users x where x.email_confirmed_at is not null and x.deleted_at is null and x.banned_until is null and not exists(select from campus_wallet.accounts a where a.owner=x.id) limit 1;
  if u is null then raise exception 'need a verified test account'; end if;
  insert into campus_wallet.accounts(owner,handle) values(u,'sec_ada'); perform set_config('request.jwt.claim.sub',u::text,true);
  perform public.campus_bank_v1('student-one-1',15000);
  perform public.campus_bank_v1('student-two-2',c);
  -- An hour of honest hustling on the second student is all kept.
  for i in 1..8 loop c := c+4000; r := public.campus_bank_v1('student-two-2',c); if (r->>'cut')::bigint<>0 then raise exception 'honest money held: %',r; end if; end loop;
  r := public.campus_bank_v1('student-two-2',c+5000000); if (r->>'cut')::bigint<>5000000 then raise exception 'a wild jump was kept: %',r; end if;
  for i in 3..5 loop perform public.campus_bank_v1('student-more-'||i,20000); end loop;
  perform public.campus_bank_v1('student-more-6',20000); r := public.campus_bank_v1('student-more-6',120000); if (r->>'cut')::bigint<>60000 then raise exception 'sixth student: %',r; end if;
end $$;
rollback;
