-- Run on staging after the decor migration. Requires one verified test user with no wallet. Changes nothing.
begin;
do $$
declare i uuid; r jsonb; spots text := 'x1~sofa~0~300~250~0.h0-3~0.bed~~0~120~480~90';
begin
  select u.id into i from auth.users u where u.email_confirmed_at is not null and u.deleted_at is null and u.banned_until is null and not exists(select from campus_wallet.accounts a where a.owner=u.id) limit 1;
  insert into campus_wallet.accounts(owner,handle) values(i,'decor_ada'); perform set_config('request.jwt.claim.sub',i::text,true);
  r := public.campus_home_v1('sync',null,jsonb_build_object('area','giri','type','flat','room',jsonb_build_object('layout','cosy','wall','blue','spots',spots)));
  if r#>>'{home,room,spots}' is distinct from spots then raise exception 'spots: %', r; end if;
  if public.campus_home_v1('sync',null,'{"area":"giri","type":"flat","room":{"spots":"<b>hi</b>"}}')#>>'{home,room,spots}' is not null then raise exception 'unsafe spots kept'; end if;
  if public.campus_home_v1('sync',null,jsonb_build_object('area','giri','type','flat','room',jsonb_build_object('spots',repeat('a',2401))))#>>'{home,room,spots}' is not null then raise exception 'too long'; end if;
end $$;
rollback;
