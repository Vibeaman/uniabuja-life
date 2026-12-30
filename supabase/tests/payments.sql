-- Run on staging after the payments migration. Requires two verified test users with no wallet. Changes nothing.
begin;
do $$
declare i uuid[]; g uuid; r jsonb; old jsonb := campus_admin.payments();
begin
  select array_agg(id) into i from (select u.id from auth.users u where u.email_confirmed_at is not null and u.deleted_at is null and u.banned_until is null
    and not exists(select from campus_wallet.accounts x where x.owner=u.id) order by u.created_at limit 2) q;
  if coalesce(cardinality(i),0)<>2 then raise exception 'need two verified test accounts'; end if;
  delete from campus_pay.orders;
  insert into campus_wallet.accounts(owner,handle) values(i[1],'pay_ada'),(i[2],'pay_bola');
  insert into campus_gifts.gifts(owner,amount,note) values(i[1],50000,'') returning id into g;
  insert into campus_pay.orders(ref,owner,pack,naira,cash,live,status,paid_at,gift) values
    ('ual-'||repeat('1',32),i[1],'p500',500,50000,true,'paid',now(),g),('ual-'||repeat('2',32),i[2],'p1000',1000,110000,true,'paid',now()-interval '3 days',gen_random_uuid()),
    ('ual-'||repeat('3',32),i[2],'p5000',5000,600000,true,'paid',now()-interval '30 days',null),('ual-'||repeat('4',32),i[1],'p10000',10000,1300000,false,'paid',now(),null),
    ('ual-'||repeat('5',32),i[1],'p2000',2000,230000,true,'waiting',null,null),('ual-'||repeat('6',32),i[1],'p2000',2000,230000,true,'dropped',null,null),('ual-'||repeat('7',32),null,'p2000',2000,230000,true,'wrong',null,null);
  r := campus_admin.stats()->'payments';
  if (r->>'today')::int<>500 or (r->>'week')::int<>1500 or (r->>'total')::int<>6500 or (r->>'paid')::int<>3 or (r->>'buyers')::int<>2 then raise exception 'sums %',r; end if;
  if jsonb_array_length(r->'list')<>5 then raise exception 'list %',r->'list'; end if;
  if not exists(select from jsonb_array_elements(r->'list') x where x->>'gift'=g::text and x->>'collected'='false' and x->>'gone'='false' and x->>'who'='pay_ada') then raise exception 'gift %',r; end if;
  if (select count(*) from jsonb_array_elements(r->'list') x where x->>'gone'='true')<>1 then raise exception 'gone %',r; end if;
  if has_function_privilege('anon','campus_admin.payments()','execute') or has_function_privilege('authenticated','campus_admin.payments()','execute') or has_function_privilege('authenticated','campus_admin.stats()','execute') then raise exception 'too open'; end if;
  raise notice 'payments: all good';
end $$;
rollback;
