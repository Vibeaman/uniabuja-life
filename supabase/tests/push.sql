-- Run on staging after the push migration. Requires three verified test users with no wallet. Changes nothing.
begin;
create or replace function campus_push.night() returns boolean language sql as $$ select coalesce(current_setting('test.night',true),'')='yes' $$;
do $$
declare i uuid[]; r jsonb; key text; w text; k int;
  a jsonb := jsonb_build_object('endpoint','https://web.push.apple.com/abc','p256dh',repeat('B',87),'auth',repeat('a',22)); b jsonb;
begin
  select array_agg(id) into i from (select u.id from auth.users u where u.email_confirmed_at is not null and u.deleted_at is null and u.banned_until is null
    and not exists(select from campus_wallet.accounts x where x.owner=u.id) order by u.created_at limit 3) q;
  if coalesce(cardinality(i),0)<>3 then raise exception 'need three verified test accounts'; end if;
  delete from campus_push.notes; delete from campus_push.devices; delete from campus_push.players;
  insert into campus_wallet.accounts(owner,handle) values(i[1],'push_ada'),(i[2],'push_bola'),(i[3],'push_ife');
  insert into campus_mail.settings(owner) select unnest(i) on conflict do nothing;
  key := campus_push.new_key(); w := campus_push.hash('campus-push:'||key);
  if length(key)<>64 or exists(select from campus_push.door d where d.code in (key,w)) then raise exception 'key kept'; end if;
  begin perform public.campus_push_server_v1('nope','take'); raise exception 'open'; exception when others then if sqlerrm<>'not_the_server' then raise; end if; end;
  begin perform public.campus_push_server_v1(null,'take'); raise exception 'open'; exception when others then if sqlerrm<>'not_the_server' then raise; end if; end;

  -- Nobody asked for notifications, so nothing is kept.
  insert into campus_mail.messages(sender,recipient,ticket,body) values(i[2],i[1],gen_random_uuid(),'hello');
  if exists(select from campus_push.notes) then raise exception 'kept for nobody'; end if;
  perform set_config('request.jwt.claim.sub',i[1]::text,true);
  r := public.campus_push_v1('on',a); if not (r->>'on')::boolean or r->'off'<>'[]' then raise exception 'on %',r; end if;
  foreach b in array array[a||'{"endpoint":"https://evil.example/x"}', a||'{"endpoint":"https://web.push.apple.com.evil.example/x"}', a||'{"endpoint":"http://web.push.apple.com/x"}', a||'{"auth":"x"}', 'null'::jsonb] loop
    begin perform public.campus_push_v1('on',b); raise exception 'took %',b; exception when others then if sqlerrm<>'invalid_device' then raise; end if; end;
  end loop;

  insert into campus_mail.messages(sender,recipient,ticket,body) values(i[2],i[1],gen_random_uuid(),'secret words'),(i[2],i[1],gen_random_uuid(),'again');
  insert into campus_gifts.gifts(owner,sender,amount,ticket) values(i[1],i[3],5000,gen_random_uuid()),(i[1],i[3],2000,gen_random_uuid());
  insert into campus_love.people(owner,adult,open) select unnest(i),true,true on conflict (owner) do update set adult=true,open=true;
  insert into campus_love.ties(asker,asked,status) values(i[3],i[1],'asked');
  if (select count(*) from campus_push.notes)<>3 then raise exception 'notes'; end if;
  if public.campus_push_server_v1(w,'take')<>'[]' then raise exception 'too soon'; end if;
  update campus_push.notes set first_at=now()-interval '2 minutes', last_at=now()-interval '2 minutes';
  perform set_config('test.night','yes',true); r := public.campus_push_server_v1(w,'take'); if r<>'[]' or not exists(select from campus_push.notes) then raise exception 'woke them'; end if; perform set_config('test.night','',true);
  r := public.campus_push_server_v1(w,'take');
  if jsonb_array_length(r)<>1 or r->0->'notes'<>'[{"kind":"love","who":"push_ife","amount":0},{"kind":"cash","who":"push_ife","amount":7000},{"kind":"msg","who":"push_bola","amount":0}]'::jsonb
    or r->0->'to'->0->>'endpoint'<>a->>'endpoint' or r::text ~ 'secret' then raise exception 'take %',r; end if;
  if public.campus_push_server_v1(w,'take')<>'[]' then raise exception 'twice'; end if;

  -- Three hours apart, two a day; what is left waits.
  for k in 1..3 loop
    insert into campus_mail.messages(sender,recipient,ticket,body) values(i[2],i[1],gen_random_uuid(),'x'); update campus_push.notes set first_at=now()-interval '2 minutes', last_at=now()-interval '2 minutes';
    r := public.campus_push_server_v1(w,'take'); if (r='[]')<>(k in (1,3)) then raise exception 'pace % %',k,r; end if;
    update campus_push.players set last_at=now()-interval '4 hours';
  end loop;
  if public.campus_push_server_v1(w,'ludo','{"to":"push_ada","with":"push_bola"}')<>'[]' then raise exception 'three in a day'; end if;
  update campus_push.players set day=day-1; if public.campus_push_server_v1(w,'ludo','{"to":"push_ada","with":"push_bola"}')->0->'notes'->0<>'{"kind":"ludo","who":"push_bola"}'::jsonb then raise exception 'ludo'; end if;

  -- Opening the game first means there is nothing to say.
  update campus_push.players set day=null,last_at=null; insert into campus_play.now(owner,seen_at) values(i[1],clock_timestamp()) on conflict (owner) do update set seen_at=clock_timestamp();
  r := public.campus_push_server_v1(w,'take'); if r<>'[]' or exists(select from campus_push.notes) then raise exception 'they had seen it'; end if;
  -- Choosing what to hear about.
  r := public.campus_push_v1('kinds',null,array['msg','ludo']); if r->'off'<>'["msg","ludo"]' then raise exception 'kinds %',r; end if;
  insert into campus_mail.messages(sender,recipient,ticket,body) values(i[2],i[1],gen_random_uuid(),'x'); if exists(select from campus_push.notes) then raise exception 'did not want it'; end if;
  if public.campus_push_server_v1(w,'ludo','{"to":"push_ada","with":"push_bola"}')<>'[]' then raise exception 'did not want ludo'; end if;
  begin perform public.campus_push_v1('kinds',null,array['adverts']); raise exception 'odd'; exception when others then if sqlerrm<>'invalid_kinds' then raise; end if; end;
  -- The same phone with another player: only the new one hears.
  perform set_config('request.jwt.claim.sub',i[2]::text,true); perform public.campus_push_v1('on',a);
  if (select owner from campus_push.devices)<>i[2] then raise exception 'two owners'; end if;
  perform set_config('request.jwt.claim.sub',i[1]::text,true); perform public.campus_push_v1('off',a); if not exists(select from campus_push.devices) then raise exception 'took another player''s phone away'; end if;
  perform public.campus_push_server_v1(w,'gone',jsonb_build_object('endpoints',jsonb_build_array(a->>'endpoint'))); if exists(select from campus_push.devices) then raise exception 'gone'; end if;
  -- If notes ever break, messages still arrive.
  perform set_config('request.jwt.claim.sub',i[1]::text,true); perform public.campus_push_v1('on',a); perform public.campus_push_v1('kinds',null,'{}');
  alter table campus_push.notes add constraint broken check(false) not valid;
  insert into campus_mail.messages(sender,recipient,ticket,body) values(i[2],i[1],gen_random_uuid(),'still here');
  if has_function_privilege('anon','public.campus_push_v1(text,jsonb,text[])','execute') or has_function_privilege('authenticated','public.campus_push_server_v1(text,text,jsonb)','execute')
    or has_schema_privilege('authenticated','campus_push','usage') or has_function_privilege('anon','campus_push.new_key()','execute') then raise exception 'open door'; end if;
end $$;
rollback;
