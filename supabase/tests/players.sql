-- Rolls everything back. Needs two verified accounts without wallets.
begin;
do $$
declare p uuid[]; t uuid := gen_random_uuid(); r jsonb; msg text; c record;
begin
  select array_agg(id) into p from (select id from auth.users u where email_confirmed_at is not null and deleted_at is null and not exists(select 1 from campus_wallet.accounts where owner=u.id) order by created_at limit 2) x;
  if coalesce(cardinality(p),0) <> 2 then raise exception 'need two verified test accounts'; end if;
  perform set_config('request.jwt.claim.sub',p[1]::text,true);
  begin perform public.campus_send_v1('send_bola',500,t); raise exception 'no username'; exception when others then if sqlerrm<>'register_first' then raise; end if; end;
  insert into campus_wallet.accounts(owner,handle) values(p[1],'send_ada'),(p[2],'send_bola');
  -- With the bank open, the money has to be there first.
  if to_regprocedure('public.campus_bank_v1(text,bigint,jsonb)') is not null then update auth.users set created_at=now()-interval '9 days' where id=p[1]; execute 'select public.campus_bank_v1(''student-send'',200000)'; end if;
  perform public.campus_send_v1('@Send_Bola',5000,t); perform public.campus_send_v1('send_bola',5000,t);
  for c in select * from (values ('send_bola',6000::bigint,t,'ticket_mismatch'),('send_ada',500,gen_random_uuid(),'same_player'),('nobody_x',500,gen_random_uuid(),'unknown_player'),('send_bola',99,gen_random_uuid(),'invalid_transfer'),('send_bola',2000001,gen_random_uuid(),'invalid_transfer'),('send_bola',-5,gen_random_uuid(),'invalid_transfer')) v(who,n,k,want) loop
    begin perform public.campus_send_v1(c.who,c.n,c.k); raise exception 'accepted %',c.want; exception when others then if sqlerrm<>c.want then raise; end if; end;
  end loop;
  perform public.campus_send_v1('send_bola',50000,gen_random_uuid());
  begin perform public.campus_send_v1('send_bola',45001,gen_random_uuid()); raise exception 'over the limit'; exception when others then if sqlerrm<>'daily_limit' then raise; end if; end;
  perform public.campus_send_v1('send_bola',45000,gen_random_uuid());
  perform public.campus_report_v1('send_bola','scam','hello');
  if (select reports_about_them from campus_reports.latest where reported='send_bola') <> 1 then raise exception 'report'; end if;
  perform set_config('request.jwt.claim.sub',p[2]::text,true);
  r := public.campus_gifts_v1('list','student-b'); if jsonb_array_length(r)<>3 or r->0->>'from'<>'send_ada' or not (r->0->>'player')::boolean then raise exception 'list %', r; end if;
  perform campus_gifts.give('send_bola',7); r := public.campus_gifts_v1('list','student-b'); if r->3->>'from' is not null or (r->3->>'player')::boolean then raise exception 'owner gift %', r; end if;
end $$;
rollback;
select 'players: all good' as result;
