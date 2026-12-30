-- Run on staging after the shop migration. Requires three verified test users with no wallet. Changes nothing.
begin;
do $$
declare i uuid[]; w text; r jsonb; ref1 text; ref2 text; n int; t jsonb := '{"live":false}'; key text;
begin
  select array_agg(id) into i from (select u.id from auth.users u where u.email_confirmed_at is not null and u.deleted_at is null and u.banned_until is null
    and not exists(select from campus_wallet.accounts x where x.owner=u.id) order by u.created_at limit 3) q;
  if coalesce(cardinality(i),0)<>3 then raise exception 'need three verified test accounts'; end if;
  insert into campus_wallet.accounts(owner,handle) values(i[1],'shop_ada'),(i[2],'shop_bola'),(i[3],'shop_ife');
  key := campus_push.new_key(); w := campus_push.hash('campus-push:'||key);
  begin perform public.campus_pay_server_v1('nope','settle',t); raise exception 'open door'; exception when others then if sqlerrm<>'not_the_server' then raise; end if; end;
  begin perform public.campus_pay_server_v1(null,'settle',t); raise exception 'open door'; exception when others then if sqlerrm<>'not_the_server' then raise; end if; end;
  perform set_config('request.jwt.claim.sub',i[1]::text,true); perform set_config('request.jwt.claims',jsonb_build_object('sub',i[1])::text,true);
  -- Shut, then test mode: only testers see it or can start.
  update campus_pay.shop set mode='off'; if (public.campus_shop_v1()->>'open')::boolean then raise exception 'off is open'; end if;
  perform public.campus_pay_server_v1(w,'mode','{"mode":"test"}'); if (public.campus_shop_v1()->>'open')::boolean then raise exception 'test open to all'; end if;
  if public.campus_pay_server_v1(w,'start',t||'{"player":"shop_ada","pack":"p1000"}')->>'no'<>'closed' then raise exception 'stranger bought'; end if;
  insert into campus_pay.testers values(i[1]); r := public.campus_shop_v1(); if not (r->>'open')::boolean or jsonb_array_length(r->'packs')<>5 or r->'packs'->1->>'cash'<>'110000' then raise exception 'packs %',r; end if;
  if public.campus_pay_server_v1(w,'start',t||'{"player":"shop_ada","pack":"p9"}')->>'no'<>'pack' then raise exception 'odd pack'; end if;
  if public.campus_pay_server_v1(w,'start','{"live":true,"player":"shop_ada","pack":"p500"}')->>'no'<>'closed' then raise exception 'mixed modes'; end if;
  r := public.campus_pay_server_v1(w,'start',t||'{"player":"shop_ada","pack":"p1000"}'); ref1 := r->>'ref'; if ref1 is null or r->>'naira'<>'1000' or r->>'email' is null then raise exception 'start %',r; end if;
  -- Nothing arrives until it is settled; then once, however often.
  select count(*) into n from campus_gifts.gifts g where g.owner=i[1]; if n<>0 then raise exception 'early'; end if;
  if public.campus_pay_server_v1(w,'look',t||jsonb_build_object('player','shop_bola','ref',ref1))->>'status'<>'none' then raise exception 'saw another order'; end if;
  if public.campus_pay_server_v1(w,'settle',jsonb_build_object('live',true,'ref',ref1,'kobo',100000,'currency','NGN'))->>'status'<>'none' then raise exception 'live settled test'; end if;
  for n in 1..3 loop if public.campus_pay_server_v1(w,'settle',t||jsonb_build_object('ref',ref1,'kobo',100000,'currency','NGN'))->>'status'<>'paid' then raise exception 'not paid'; end if; end loop;
  select count(*) into n from campus_gifts.gifts g where g.owner=i[1] and g.amount=110000 and g.sender is null; if n<>1 then raise exception 'gifts %',n; end if;
  -- The wrong amount or currency gives nothing, ever.
  ref2 := public.campus_pay_server_v1(w,'start',t||'{"player":"shop_ada","pack":"p10000"}')->>'ref';
  if public.campus_pay_server_v1(w,'settle',t||jsonb_build_object('ref',ref2,'kobo',50000,'currency','NGN'))->>'status'<>'wrong' then raise exception 'underpaid'; end if;
  select count(*) into n from campus_gifts.gifts g where g.owner=i[1]; if n<>1 then raise exception 'underpaid gift'; end if;
  -- The day's limit, and too many tries.
  if (public.campus_shop_v1()->>'left')::int<>49000 then raise exception 'left %',public.campus_shop_v1(); end if;
  insert into campus_pay.orders(ref,owner,pack,naira,cash,live,status,paid_at,made_at) values('ual-'||repeat('b',32),i[1],'p10000',45000,1,false,'paid',now(),now()-interval '3 hours');
  if public.campus_pay_server_v1(w,'start',t||'{"player":"shop_ada","pack":"p5000"}')->>'no'<>'full' then raise exception 'past the limit'; end if;
  for n in 1..8 loop perform public.campus_pay_server_v1(w,'start',t||'{"player":"shop_ada","pack":"p500"}'); end loop;
  if public.campus_pay_server_v1(w,'start',t||'{"player":"shop_ada","pack":"p500"}')->>'no'<>'slow' then raise exception 'no brake'; end if;
  -- Which orders to ask about: not brand new, not twice in a minute, and none after two days.
  update campus_pay.orders set made_at=now()-interval '5 minutes' where status='waiting'; if jsonb_array_length(public.campus_pay_server_v1(w,'waiting',t))<>8 then raise exception 'waiting'; end if;
  if public.campus_pay_server_v1(w,'waiting',t)<>'[]'::jsonb then raise exception 'asked twice'; end if;
  update campus_pay.orders set made_at=now()-interval '3 days' where status='waiting'; perform public.campus_pay_server_v1(w,'waiting',t); if exists(select from campus_pay.orders where status='waiting') then raise exception 'kept too long'; end if;
  -- Live: everybody. Players can never reach the server's side or the tables.
  perform public.campus_pay_server_v1(w,'mode','{"mode":"live"}'); perform set_config('request.jwt.claim.sub',i[2]::text,true); perform set_config('request.jwt.claims',jsonb_build_object('sub',i[2])::text,true);
  r := public.campus_shop_v1(); if not (r->>'open')::boolean or (r->>'test')::boolean or r->'orders'<>'[]'::jsonb then raise exception 'live %',r; end if;
  if has_function_privilege('authenticated','public.campus_pay_server_v1(text,text,jsonb)','execute') or has_schema_privilege('authenticated','campus_pay','usage') or has_schema_privilege('anon','campus_pay','usage') then raise exception 'too open'; end if;
  raise notice 'shop: all good';
end $$;
rollback;
