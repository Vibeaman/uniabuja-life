-- The money shop: real naira for game money, through Paystack. The game never says that something was paid.
-- The campus server (server/campus/pay.mjs) asks Paystack itself, and only then does the money arrive, as a gift
-- to collect. It uses the same door as phone notifications, so run 202612290004_push.sql first.
-- While the server has a test key, only the players in campus_pay.testers can see the shop:
--   insert into campus_pay.testers select a.owner from campus_wallet.accounts a where a.handle='username';
begin;
create schema if not exists campus_pay;
revoke all on schema campus_pay from public, anon, authenticated;
create table if not exists campus_pay.shop (only_one boolean primary key default true check(only_one), mode text not null default 'off' check(mode in ('off','test','live')), at timestamptz not null default now());
insert into campus_pay.shop default values on conflict do nothing;
create table if not exists campus_pay.testers (owner uuid primary key references auth.users(id) on delete cascade);
create table if not exists campus_pay.orders (
  ref text primary key check(ref ~ '^ual-[0-9a-f]{32}$'),
  owner uuid references auth.users(id) on delete set null, -- the record of a payment outlives the account
  pack text not null, naira int not null check(naira>0), cash bigint not null check(cash between 1 and 50000000),
  live boolean not null, status text not null default 'waiting' check(status in ('waiting','paid','dropped','wrong')),
  made_at timestamptz not null default clock_timestamp(), checked_at timestamptz, paid_at timestamptz,
  gift uuid
);
create index if not exists orders_owner on campus_pay.orders(owner, made_at);
create index if not exists orders_waiting on campus_pay.orders(made_at) where status='waiting';
alter table campus_pay.shop enable row level security;
alter table campus_pay.testers enable row level security;
alter table campus_pay.orders enable row level security;
revoke all on all tables in schema campus_pay from public, anon, authenticated;

create or replace function campus_pay.packs() returns table(id text, naira int, cash bigint) language sql immutable set search_path = '' as $$
  values ('p500',500,50000::bigint), ('p1000',1000,110000), ('p2000',2000,230000), ('p5000',5000,600000), ('p10000',10000,1300000) $$;
create or replace function campus_pay.most_a_day() returns int language sql immutable set search_path = '' as $$ select 50000 $$; -- real naira, for each player
create or replace function campus_pay.open_for(who uuid) returns boolean language sql stable set search_path = '' as $$
  select coalesce((select s.mode='live' or (s.mode='test' and exists(select 1 from campus_pay.testers t where t.owner=who)) from campus_pay.shop s),false) $$;
create or replace function campus_pay.spent(who uuid) returns bigint language sql stable set search_path = '' as $$
  select coalesce(sum(o.naira),0)::bigint from campus_pay.orders o where o.owner=who and o.status='paid' and o.live=(select s.mode='live' from campus_pay.shop s) and o.paid_at>now()-interval '24 hours' $$;

-- What a player sees: the prices, and their own last payments.
create or replace function public.campus_shop_v1() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare actor uuid := auth.uid();
begin
  if actor is null or not exists (select 1 from auth.users u join campus_wallet.accounts a on a.owner=u.id where u.id=actor and u.email_confirmed_at is not null
    and u.deleted_at is null and (u.banned_until is null or u.banned_until < now())) then raise exception 'verified_account_required'; end if;
  if not campus_pay.open_for(actor) then return jsonb_build_object('open',false); end if;
  return jsonb_build_object('open',true,'test',(select s.mode='test' from campus_pay.shop s),'left',greatest(0,campus_pay.most_a_day()-campus_pay.spent(actor)),
    'packs',(select jsonb_agg(jsonb_build_object('id',p.id,'naira',p.naira,'cash',p.cash) order by p.naira) from campus_pay.packs() p),
    'orders',coalesce((select jsonb_agg(jsonb_build_object('ref',o.ref,'naira',o.naira,'cash',o.cash,'status',o.status,'at',o.made_at) order by o.made_at desc)
      from (select * from campus_pay.orders x where x.owner=actor and x.status in ('paid','waiting') order by x.made_at desc limit 10) o),'[]'::jsonb));
end $$;

-- For the campus server only. The word is checked, not a sign-in.
create or replace function public.campus_pay_server_v1(word text, operation text, params jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare live_ boolean := (params->>'live')::boolean; who uuid; mail text; p record; o campus_pay.orders%rowtype; made text; g uuid; ask_about jsonb;
begin
  if word is null or not exists(select 1 from campus_push.door d where d.code=campus_push.hash(word)) then raise exception 'not_the_server'; end if;
  if operation='mode' then -- the server says which key it has, each time it starts
    update campus_pay.shop s set mode=params->>'mode', at=now() where s.only_one; return '{}'::jsonb;
  end if;
  if live_ is null then raise exception 'invalid_operation'; end if;
  if operation='start' then
    select a.owner, u.email into who, mail from campus_wallet.accounts a join auth.users u on u.id=a.owner where a.handle=params->>'player'
      and u.email_confirmed_at is not null and u.deleted_at is null and (u.banned_until is null or u.banned_until < now());
    if who is null or not campus_pay.open_for(who) or live_ is distinct from (select s.mode='live' from campus_pay.shop s) then return jsonb_build_object('no','closed'); end if;
    select * into p from campus_pay.packs() x where x.id=params->>'pack'; if not found then return jsonb_build_object('no','pack'); end if;
    perform pg_advisory_xact_lock(hashtextextended('shop:'||who::text,0));
    if campus_pay.spent(who)+p.naira > campus_pay.most_a_day() then return jsonb_build_object('no','full'); end if;
    if (select count(*) from campus_pay.orders x where x.owner=who and x.made_at>now()-interval '1 hour') >= 10 then return jsonb_build_object('no','slow'); end if;
    made := 'ual-'||replace(gen_random_uuid()::text,'-','');
    insert into campus_pay.orders(ref,owner,pack,naira,cash,live) values(made,who,p.id,p.naira,p.cash,live_);
    return jsonb_build_object('ref',made,'naira',p.naira,'cash',p.cash,'email',mail);
  elsif operation='look' then -- one order, for the player who made it
    select x.* into o from campus_pay.orders x join campus_wallet.accounts a on a.owner=x.owner where x.ref=params->>'ref' and a.handle=params->>'player' and x.live=live_;
    if not found then return jsonb_build_object('status','none'); end if;
    return jsonb_build_object('status',o.status,'naira',o.naira,'cash',o.cash);
  elsif operation='waiting' then -- orders worth asking Paystack about: new ones often, older ones now and then, for two days
    update campus_pay.orders x set status='dropped' where x.status='waiting' and x.made_at<now()-interval '2 days';
    with due as (update campus_pay.orders x set checked_at=now() where x.ref in (
      select y.ref from campus_pay.orders y where y.status='waiting' and y.live=live_ and y.made_at<now()-interval '40 seconds'
        and (y.checked_at is null or y.checked_at < now()-case when y.made_at>now()-interval '20 minutes' then interval '1 minute' else interval '30 minutes' end)
        order by y.checked_at nulls first limit 20 for update skip locked) returning x.ref)
      select coalesce(jsonb_agg(due.ref),'[]'::jsonb) into ask_about from due;
    return ask_about;
  elsif operation='settle' then -- Paystack said yes to the server. Once only, whoever asks and however often.
    select * into o from campus_pay.orders x where x.ref=params->>'ref' and x.live=live_ for update;
    if not found then return jsonb_build_object('status','none'); end if;
    if o.status='paid' then return jsonb_build_object('status','paid','cash',o.cash); end if;
    if (params->>'kobo')::bigint is distinct from o.naira::bigint*100 or params->>'currency' is distinct from 'NGN' then
      update campus_pay.orders x set status='wrong' where x.ref=o.ref; return jsonb_build_object('status','wrong');
    end if;
    if o.owner is not null then insert into campus_gifts.gifts(owner,amount,note) values(o.owner,o.cash,'Thank you for supporting the game!') returning id into g; end if;
    update campus_pay.orders x set status='paid', paid_at=now(), gift=g where x.ref=o.ref;
    return jsonb_build_object('status','paid','cash',o.cash);
  end if;
  raise exception 'invalid_operation';
end $$;
revoke all on all functions in schema campus_pay from public, anon, authenticated;
revoke all on function public.campus_shop_v1(), public.campus_pay_server_v1(text,text,jsonb) from public, anon, authenticated;
grant execute on function public.campus_shop_v1() to authenticated;
grant execute on function public.campus_pay_server_v1(text,text,jsonb) to anon;
commit;
