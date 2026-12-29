-- Rolls everything back. Needs two verified accounts without wallets.
begin;
do $$
declare p uuid[]; t uuid := gen_random_uuid(); r jsonb; me jsonb; c record; g uuid; k text; msg text; n int;
begin
  select array_agg(id) into p from (select id from auth.users u where email_confirmed_at is not null and deleted_at is null and not exists(select 1 from campus_wallet.accounts where owner=u.id) order by created_at limit 2) x;
  if coalesce(cardinality(p),0) <> 2 then raise exception 'need two verified test accounts'; end if;
  delete from campus_admin.door where only_one; perform set_config('request.jwt.claim.sub','',true);
  if public.campus_admin_open_v1('5937')->>'why'<>'no_code' then raise exception 'open without a code'; end if;
  foreach msg in array array['1234','0000','777777','9876','12','12a4','',null] loop
    begin perform campus_admin.set_code(msg); raise exception 'easy code %',msg; exception when others then if sqlerrm like 'easy code%' then raise; end if; end;
  end loop;
  perform campus_admin.set_code('5937');
  for n in 1..4 loop r := public.campus_admin_open_v1('5938'); if r->>'why'<>'wrong' or (r->>'left')::int<>5-n then raise exception 'try % %',n,r; end if; end loop;
  r := public.campus_admin_open_v1(null); if r->>'why'<>'shut' or (r->>'wait')::int not between 890 and 900 then raise exception 'shut %',r; end if;
  if public.campus_admin_open_v1('5937')->>'why'<>'shut' then raise exception 'right code beat the lock'; end if;
  update campus_admin.door set shut_until=now()-interval '1 second'; r := public.campus_admin_open_v1('1'); if (r->>'wait')::int not between 1790 and 1800 then raise exception 'not doubled %',r; end if;
  update campus_admin.door set shut_until=now()-interval '1 second', wrong=900; r := public.campus_admin_open_v1('1'); if (r->>'wait')::int not between 86390 and 86400 then raise exception 'a day %',r; end if;
  perform campus_admin.unlock(); r := public.campus_admin_open_v1('5937'); k := r->>'pass'; if char_length(k)<70 or exists(select 1 from campus_admin.passes where pass=k) then raise exception 'pass %',r; end if;
  perform set_config('request.jwt.claim.sub',p[2]::text,true);
  perform public.campus_ping_v1('{"n":"x"}'); if exists(select 1 from campus_play.now where owner=p[2]) then raise exception 'no username, no line'; end if;
  insert into campus_wallet.accounts(owner,handle) values(p[1],'adm_boss'),(p[2],'adm_kid');
  for c in select unnest(array['stats','gift','cancel','list_off']) as op loop
    begin perform public.campus_admin_v1('guess',c.op,'adm_kid',5,'',gen_random_uuid()); raise exception 'used % without a pass',c.op; exception when others then if sqlerrm<>'not_admin' then raise; end if; end;
  end loop;
  -- Time played: close check-ins add up, a long gap does not, and a huge claim is dropped.
  perform public.campus_ping_v1('{"n":"Kid","m":7000}');
  update campus_play.now set seen_at=clock_timestamp()-interval '61 seconds' where owner=p[2]; perform public.campus_ping_v1('{"n":"Kid","m":7100}');
  update campus_play.now set seen_at=clock_timestamp()-interval '5 hours' where owner=p[2]; perform public.campus_ping_v1('{"n":"Kid","m":7200}');
  if (select sum(seconds) from campus_play.days where owner=p[2]) <> 61 then raise exception 'time %',(select sum(seconds) from campus_play.days where owner=p[2]); end if;
  perform public.campus_ping_v1(jsonb_build_object('n',repeat('x',5000))); if (select about from campus_play.now where owner=p[2])<>'{}'::jsonb then raise exception 'too big'; end if;
  perform public.campus_ping_v1('{"n":"Kid","m":7200}');

  perform set_config('request.jwt.claim.sub',p[1]::text,true);
  r := public.campus_admin_v1(k,'stats'); select x into me from jsonb_array_elements(r->'players') x where x->>'username'='adm_kid';
  if not (me->>'online')::boolean or me->'about'->>'m'<>'7200' or (me->>'today')::int not between 61 and 63 then raise exception 'stats %',me; end if;
  perform public.campus_admin_v1(k,'gift','@Adm_Kid',750000000000,'Enjoy',t); perform public.campus_admin_v1(k,'gift','adm_kid',750000000000,'Enjoy',t);
  if (select count(*) from campus_gifts.gifts where owner=p[2])<>1 then raise exception 'given twice'; end if;
  for c in select * from (values ('adm_kid',5::bigint,t,'ticket_mismatch'),('nobody_x',5,gen_random_uuid(),'unknown_player'),('adm_kid',0,gen_random_uuid(),'invalid_gift'),('adm_kid',-9,gen_random_uuid(),'invalid_gift'),('adm_kid',1000000000001,gen_random_uuid(),'invalid_gift'),('adm_kid',5,null,'invalid_gift')) v(who,cash,tick,want) loop
    begin perform public.campus_admin_v1(k,'gift',c.who,c.cash,'',c.tick); raise exception 'accepted %',c.want; exception when others then if sqlerrm<>c.want then raise; end if; end;
  end loop;
  -- A gift can be taken back until it is collected.
  perform public.campus_admin_v1(k,'gift','adm_kid',90,'',gen_random_uuid()); select id into g from campus_gifts.gifts where owner=p[2] and amount=90;
  perform public.campus_admin_v1(k,'cancel',gift_id=>g); if exists(select 1 from campus_gifts.gifts where id=g) then raise exception 'not cancelled'; end if;
  select id into g from campus_gifts.gifts where owner=p[2];
  perform set_config('request.jwt.claim.sub',p[2]::text,true); r := public.campus_gifts_v1('collect','student-b',g); if r->0->>'amount'<>'750000000000' or r->0->>'from' is not null then raise exception 'collect %',r; end if;
  begin perform public.campus_send_v1('adm_boss',2000001,gen_random_uuid()); raise exception 'player limit gone'; exception when others then if sqlerrm<>'invalid_transfer' then raise; end if; end;
  perform public.campus_rich_v1('report',750000007200);
  perform set_config('request.jwt.claim.sub',p[1]::text,true);
  begin perform public.campus_admin_v1(k,'cancel',gift_id=>g); raise exception 'took back spent money'; exception when others then if sqlerrm<>'too_late' then raise; end if; end;
  perform public.campus_admin_v1(k,'list_off','adm_kid'); if (select counts from campus_rich.board where owner=p[2]) then raise exception 'still ranked'; end if;
  perform public.campus_admin_v1(k,'list_on','adm_kid'); if not (select counts from campus_rich.board where owner=p[2]) then raise exception 'not back'; end if;
  update campus_admin.passes set until=now()-interval '1 second'; begin perform public.campus_admin_v1(k,'stats'); raise exception 'old pass'; exception when others then if sqlerrm<>'not_admin' then raise; end if; end;
  k := public.campus_admin_open_v1('5937')->>'pass'; perform public.campus_admin_v1(k,'stats'); perform campus_admin.set_code('48210');
  begin perform public.campus_admin_v1(k,'stats'); raise exception 'open after a new code'; exception when others then if sqlerrm<>'not_admin' then raise; end if; end;
  k := public.campus_admin_open_v1('48210')->>'pass'; perform public.campus_admin_v1(k,'leave'); begin perform public.campus_admin_v1(k,'stats'); raise exception 'still in'; exception when others then if sqlerrm<>'not_admin' then raise; end if; end;
end $$;
do $$ begin
  if has_schema_privilege('authenticated','campus_admin','usage') or has_schema_privilege('anon','campus_admin','usage') or has_table_privilege('anon','campus_admin.door','select') or has_schema_privilege('anon','campus_play','usage')
    or has_function_privilege('authenticated','campus_admin.stats()','execute') or has_function_privilege('authenticated','campus_admin.set_code(text)','execute') then raise exception 'open door'; end if;
end $$;
rollback;
select 'admin: all good' as result;
