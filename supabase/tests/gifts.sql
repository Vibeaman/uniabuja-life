-- Rolls everything back. Needs two verified accounts without wallets.
begin;
do $$
declare p uuid[]; g uuid; r jsonb;
begin
  select array_agg(id) into p from (select id from auth.users u where email_confirmed_at is not null and deleted_at is null and not exists(select 1 from campus_wallet.accounts where owner=u.id) order by created_at limit 2) x;
  if coalesce(cardinality(p),0) <> 2 then raise exception 'need two verified test accounts'; end if;
  insert into campus_wallet.accounts(owner,handle) values(p[1],'gift_ada'),(p[2],'gift_bola');
  select gift into g from campus_gifts.give('@Gift_Ada ',5000000,'Enjoy');
  begin perform campus_gifts.give('gift_nobody',5); raise exception 'gave to nobody'; exception when others then if sqlerrm not like 'No player%' then raise; end if; end;
  perform set_config('request.jwt.claim.sub',p[2]::text,true);
  if public.campus_gifts_v1('list','student-b') <> '[]' then raise exception 'saw another gift'; end if;
  if public.campus_gifts_v1('collect','student-b',g) <> '[]' then raise exception 'took another gift'; end if;
  perform set_config('request.jwt.claim.sub',p[1]::text,true);
  r := public.campus_gifts_v1('list','student-a'); if (r->0->>'amount')::bigint <> 5000000 or (r->0->>'collected')::boolean then raise exception 'list %', r; end if;
  r := public.campus_gifts_v1('collect','student-a',g); if not (r->0->>'collected')::boolean then raise exception 'collect %', r; end if;
  if public.campus_gifts_v1('collect','student-a',g) <> r then raise exception 'retry differs'; end if;
  if public.campus_gifts_v1('collect','student-z',g) <> '[]' then raise exception 'collected twice'; end if;
end $$;
rollback;
select 'gifts: all good' as result;
