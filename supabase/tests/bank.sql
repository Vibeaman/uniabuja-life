-- Run on staging after the bank migration. Requires three verified test users with no wallet. Changes nothing.
begin;
do $$
declare i uuid[]; r jsonb; s text := 'student-aaaa-1'; n bigint; t uuid := gen_random_uuid();
begin
  select array_agg(id) into i from (select u.id from auth.users u where u.email_confirmed_at is not null and u.deleted_at is null and u.banned_until is null
    and not exists(select from campus_wallet.accounts a where a.owner=u.id) order by u.created_at limit 3) q;
  if coalesce(cardinality(i),0)<>3 then raise exception 'need three verified test accounts'; end if;
  delete from campus_bank.students where owner=any(i); delete from campus_bank.opening where owner=any(i);
  update auth.users set created_at=now()-interval '30 days' where id=any(i);
  insert into campus_wallet.accounts(owner,handle) values(i[1],'bank_ada'),(i[2],'bank_bola'),(i[3],'bank_ife');
  perform set_config('request.jwt.claim.sub',i[1]::text,true);
  -- A normal start is untouched.
  if public.campus_bank_v1(s,120000)->>'cut' is distinct from '0' then raise exception 'start cut'; end if;
  -- An edited save: only the honest part stays.
  r := public.campus_bank_v1(s,900000000); n := (r->>'cash')::bigint;
  if n <> 120000 or (r->>'cut')::bigint <> 900000000-n then raise exception 'edited save: %', r; end if;
  -- Trying again gives nothing more.
  if (public.campus_bank_v1(s,900000000)->>'cash')::bigint > n+1000 then raise exception 'drip'; end if;
  -- A small jump keeps only what somebody could have earned.
  n := (public.campus_bank_v1(s,900000)->>'cash')::bigint; if n not between 370000 and 371000 then raise exception 'small jump: %', n; end if;
  -- Buying is fine, claiming things you never paid for is not.
  if public.campus_bank_v1(s,n-100000,'{"thing:sofa":100000}')->>'cut' <> '0' then raise exception 'bought'; end if;
  r := public.campus_bank_v1(s,n-100000,'{"thing:sofa":100000,"car:gwagon":38000000}'); if (r->>'cash')::bigint <> 0 then raise exception 'free car: %', r; end if;
  if (select wealth from campus_bank.students where owner=i[1]) > n+1000 then raise exception 'free car counted'; end if;
  -- Going back to an old save.
  perform public.campus_bank_v1(s,50000); r := public.campus_bank_v1(s,n); if (r->>'cash')::bigint > 51000 then raise exception 'rollback: %', r; end if;
  -- Sending needs real money, once per ticket.
  if public.campus_send_v1('bank_bola',20000,t)->>'sent' is distinct from 'true' then raise exception 'send'; end if; perform public.campus_send_v1('bank_bola',20000,t);
  if (select liquid from campus_bank.students where owner=i[1]) not between 30000 and 31000 then raise exception 'not debited once: %',(select liquid from campus_bank.students where owner=i[1]); end if;
  begin perform public.campus_send_v1('bank_bola',50000,gen_random_uuid()); raise exception 'sent from nothing'; exception when others then if sqlerrm<>'not_enough' then raise; end if; end;
  -- The receiver may keep it, once.
  perform set_config('request.jwt.claim.sub',i[2]::text,true); perform public.campus_bank_v1('student-bbbb-1',5000); update campus_bank.students set room=0, credit=0 where owner=i[2];
  perform public.campus_gifts_v1('collect','student-bbbb-1',(select id from campus_gifts.gifts where ticket=t));
  if public.campus_bank_v1('student-bbbb-1',25000)->>'cut' <> '0' then raise exception 'gift cut'; end if; if (public.campus_bank_v1('student-bbbb-1',45000)->>'cut')::bigint < 19000 then raise exception 'gift twice'; end if;
  -- A week of honest work with every business.
  update campus_bank.students set synced_at=now()-interval '7 days', room=0, liquid=25000, wealth=645000, assets='{"biz:food":620000}' where owner=i[2];
  if public.campus_bank_v1('student-bbbb-1',25000+7*90000,'{"biz:food":620000}')->>'cut' <> '0' then raise exception 'honest week cut'; end if;
  -- Known wealth from before comes in, more does not.
  insert into campus_bank.opening values(i[3],22000000); perform set_config('request.jwt.claim.sub',i[3]::text,true);
  if public.campus_bank_v1('student-cccc-1',22000000)->>'cut' <> '0' then raise exception 'old money cut'; end if;
  if (public.campus_bank_v1('student-cccc-1',90000000)->>'cash')::bigint > 22300000 then raise exception 'more old money'; end if;
  -- A new student does not bring it again.
  if (public.campus_bank_v1('student-cccc-2',22000000)->>'cash')::bigint > 150000 then raise exception 'copied student'; end if;
  -- The list follows the bank.
  perform public.campus_rich_v1('report',999999999); if (select worth from campus_rich.players where owner=i[3]) > 150000 then raise exception 'list'; end if;
  if campus_bank.release('bank_ada') not like '%can collect%' then
    if campus_bank.release('bank_ada') not like 'More than%' then raise exception 'release: %', campus_bank.release('bank_ada'); end if; end if;
  begin perform public.campus_bank_v1(s,-5); raise exception 'negative'; exception when others then if sqlerrm<>'invalid_balance' then raise; end if; end;
end $$;
rollback;
