-- Run on staging after the tiers migration. Requires three verified test users with no wallet. Changes nothing.
begin;
do $$
declare i uuid[]; r jsonb; c record;
begin
  select array_agg(id) into i from (select u.id from auth.users u where u.email_confirmed_at is not null and u.deleted_at is null and u.banned_until is null
    and not exists(select from campus_wallet.accounts a where a.owner=u.id) order by u.created_at limit 3) q;
  if coalesce(cardinality(i),0)<>3 then raise exception 'need three verified test accounts'; end if;
  insert into campus_wallet.accounts(owner,handle) values(i[1],'tier_ada'),(i[2],'tier_bola'),(i[3],'tier_ife');
  delete from campus_play.days where owner=any(i); delete from campus_bank.students where owner=any(i);
  insert into campus_bank.students(owner,student,liquid,wealth,assets,room) select x,'student-tier-1',90000000,90000000,'{}',0 from unnest(i) x;
  -- Days alone or hours alone are not enough.
  for c in select * from (values (0,0,1),(0,50,1),(2,5,1),(4,1,1),(4,2,2),(8,9,2),(8,10,3),(20,99,3),(31,39,3),(31,40,4)) v(d,h,want) loop
    update auth.users set created_at=now()-make_interval(days => c.d, mins => 5) where id=i[1];
    delete from campus_play.days where owner=i[1];
    insert into campus_play.days(owner,day,seconds) select i[1],date '2026-01-01'+n,case when n<c.h/20 then 72000 else (c.h%20)*3600 end from generate_series(0,c.h/20) n;
    -- Pretend the old-player rule is over by checking it separately below.
    if campus_bank.tier_of(i[1])<>c.want and not (c.want=1 and c.d>=3 and now()-make_interval(days => c.d) < timestamptz '2026-12-30 00:00+01') then raise exception 'tier % % gives %',c.d,c.h,campus_bank.tier_of(i[1]); end if;
  end loop;
  update auth.users set created_at=timestamptz '2020-01-01' where id=i[1]; delete from campus_play.days where owner=i[1];
  if campus_bank.tier_of(i[1])<>2 then raise exception 'an old player lost Tier 2'; end if;
  insert into campus_play.days(owner,day,seconds) values(i[1],date '2026-01-01',72000),(i[1],date '2026-01-02',72000);
  perform set_config('request.jwt.claim.sub',i[1]::text,true);
  r := public.campus_tier_v1(); if (r->>'tier')::int<>4 or (r->>'send')::bigint<>2000000 or (r->>'sent')::bigint<>0 or (r->>'hours')::numeric<>40 then raise exception 'own tier %',r; end if;
  -- A brand-new player can only receive so much, whoever pays.
  update auth.users set created_at=now() where id=any(i[2:3]);
  begin perform public.campus_send_v1('tier_bola',200001,gen_random_uuid()); raise exception 'new player overfilled'; exception when others then if sqlerrm<>'they_are_full' then raise; end if; end;
  perform public.campus_send_v1('tier_bola',200000,gen_random_uuid());
  begin perform public.campus_send_v1('tier_bola',100,gen_random_uuid()); raise exception 'new player overfilled later'; exception when others then if sqlerrm<>'they_are_full' then raise; end if; end;
  begin perform public.campus_send_v1('tier_ife',2000001,gen_random_uuid()); raise exception 'too big'; exception when others then if sqlerrm<>'invalid_transfer' then raise; end if; end;
  -- A brand-new player can only send ten thousand.
  perform set_config('request.jwt.claim.sub',i[2]::text,true);
  perform public.campus_send_v1('tier_ada',10000,gen_random_uuid());
  begin perform public.campus_send_v1('tier_ada',100,gen_random_uuid()); raise exception 'new player oversent'; exception when others then if sqlerrm<>'daily_limit' then raise; end if; end;
  r := public.campus_tier_v1(); if (r->>'tier')::int<>1 or (r->>'sent')::bigint<>10000 or (r->>'received')::bigint<>200000 then raise exception 'new tier %',r; end if;
  -- The big player can send all of the day's limit, and no more.
  update auth.users set created_at=timestamptz '2020-01-01' where id=i[3]; insert into campus_play.days(owner,day,seconds) values(i[3],date '2026-01-01',72000),(i[3],date '2026-01-02',72000);
  perform set_config('request.jwt.claim.sub',i[1]::text,true);
  perform public.campus_send_v1('tier_ife',1800000,gen_random_uuid());
  begin perform public.campus_send_v1('tier_ife',100,gen_random_uuid()); raise exception 'over the day'; exception when others then if sqlerrm<>'daily_limit' then raise; end if; end;
end $$;
do $$ begin
  if has_function_privilege('anon','public.campus_tier_v1()','execute') or has_function_privilege('authenticated','campus_bank.tier_of(uuid)','execute') then raise exception 'open door'; end if;
end $$;
rollback;
select 'tiers: all good' as result;
