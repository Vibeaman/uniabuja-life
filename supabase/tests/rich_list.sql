-- Rolls everything back. Needs three verified accounts without wallets.
begin;
do $$
declare p uuid[]; g uuid; r jsonb; i int;
begin
  select array_agg(id) into p from (select id from auth.users u where email_confirmed_at is not null and deleted_at is null and not exists(select 1 from campus_wallet.accounts where owner=u.id) order by created_at limit 3) x;
  if coalesce(cardinality(p),0) <> 3 then raise exception 'need three verified test accounts'; end if;
  update auth.users set created_at=now()-interval '3 days' where id=any(p);
  perform set_config('request.jwt.claim.sub',p[1]::text,true);
  if public.campus_rich_v1('report',500)->'me' <> 'null' then raise exception 'ranked without a username'; end if;
  insert into campus_wallet.accounts(owner,handle) values(p[1],'rich_ada'),(p[2],'rich_bola'),(p[3],'rich_cheat');
  perform public.campus_rich_v1('report',90000);
  perform set_config('request.jwt.claim.sub',p[3]::text,true);
  r := public.campus_rich_v1('report',999999999); if not (r->'me'->>'held')::boolean or r->'me'->>'place' is not null or jsonb_array_length(r->'top')<>1 then raise exception 'cheat %', r; end if;
  if (public.campus_rich_v1('report',2800000)->'me'->>'held')::boolean then raise exception 'honest total held'; end if;
  perform public.campus_rich_v1('report',999999999);
  select gift into g from campus_gifts.give('rich_bola',5000000);
  perform set_config('request.jwt.claim.sub',p[2]::text,true);
  if not (public.campus_rich_v1('report',5010000)->'me'->>'held')::boolean then raise exception 'uncollected gift counted'; end if;
  perform public.campus_gifts_v1('collect','student-b',g);
  r := public.campus_rich_v1('report',5010000); if (r->'me'->>'place')::int<>1 or not (r->'top'->0->>'gifted')::boolean or (r->'top'->1->>'gifted')::boolean or r->'top'->1->>'username'<>'rich_ada' then raise exception 'gift %', r; end if;
  r := public.campus_rich_v1('report',5010000,false); if r->'me'->>'place' is not null or (r->>'players')::int<>1 then raise exception 'still shown %', r; end if;
  r := public.campus_rich_v1('report',5010000); if (r->'me'->>'shown')::boolean then raise exception 'choice forgotten'; end if;
  perform campus_rich.allow('@Rich_Cheat'); if (public.campus_rich_v1('view')->'top'->0->>'username')<>'rich_cheat' then raise exception 'allow'; end if;
  perform campus_rich.allow('rich_cheat',false); if (public.campus_rich_v1('view')->>'players')::int<>1 then raise exception 'disallow'; end if;
  if r::text like '%'||p[2]::text||'%' then raise exception 'account id leaked'; end if;
end $$;
rollback;
select 'rich list: all good' as result;
