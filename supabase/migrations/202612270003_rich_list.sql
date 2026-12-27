-- The Rich List: one line per player account, sent by the game while they play. Money is kept in each
-- player's own save, so a total nobody could have earned yet is held back until the owner allows it.
begin;
create schema campus_rich;
revoke all on schema campus_rich from public, anon, authenticated;
create table campus_rich.players (
  owner uuid primary key references auth.users(id) on delete cascade,
  worth bigint not null check(worth between 0 and 9007199254740991),
  shown boolean not null default true, -- the player's own choice
  allowed boolean, -- the owner's: null follows the rule below, true always ranks, false never does
  seen_at timestamptz not null default clock_timestamp()
);
create index on campus_rich.players(worth desc);
alter table campus_rich.players enable row level security;
revoke all on all tables in schema campus_rich from public, anon, authenticated;

create function campus_rich.gifts(player uuid) returns bigint language sql stable set search_path = '' as $$
  select coalesce(sum(g.amount),0)::bigint from campus_gifts.gifts g where g.owner=player and g.collected_at is not null $$;
-- The most a student could have: a generous start, a generous day's hustle for every day, and any gifts.
create function campus_rich.believable(player uuid, worth bigint) returns boolean language sql stable set search_path = '' as $$
  select worth <= 2000000 + campus_rich.gifts(player)
    + 200000 * (1 + floor(extract(epoch from now()-u.created_at)/86400))::bigint from auth.users u where u.id=player $$;
create view campus_rich.board as
  select a.handle, p.owner, p.worth, p.shown, p.allowed, p.seen_at, g.cash as gifted,
    coalesce(p.allowed, campus_rich.believable(p.owner,p.worth)) as counts
  from campus_rich.players p join campus_wallet.accounts a on a.owner=p.owner
    cross join lateral (select campus_rich.gifts(p.owner) as cash) g;
revoke all on campus_rich.board from public, anon, authenticated;

-- For the SQL editor. See who is held back:  select * from campus_rich.board where not counts;
-- Then:  select campus_rich.allow('username');  or  select campus_rich.allow('username', false);  to keep them off.
create function campus_rich.allow(username text, yes boolean default true) returns text language plpgsql set search_path = '' as $$
declare target text := lower(btrim(username,' @'));
begin
  update campus_rich.players p set allowed=yes from campus_wallet.accounts a where a.owner=p.owner and a.handle=target;
  if not found then raise exception 'No player on the list is called %', target; end if;
  return target || case when yes then ' can be ranked' else ' is off the list' end;
end $$;
revoke all on all functions in schema campus_rich from public, anon, authenticated;

create function public.campus_rich_v1(operation text, net_worth bigint default null, show_me boolean default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid(); me campus_rich.board%rowtype; top jsonb; place bigint; total bigint;
begin
  if actor is null or not exists (
    select 1 from auth.users where id=actor and email_confirmed_at is not null
      and deleted_at is null and (banned_until is null or banned_until < now())
  ) then raise exception 'verified_account_required'; end if;
  if operation='report' then
    if net_worth is null or net_worth not between 0 and 9007199254740991 then raise exception 'invalid_worth'; end if;
    if exists(select 1 from campus_wallet.accounts where owner=actor) then
      insert into campus_rich.players(owner,worth,shown) values(actor,net_worth,coalesce(show_me,true))
        on conflict (owner) do update set worth=excluded.worth, shown=coalesce(show_me,players.shown), seen_at=clock_timestamp();
    end if;
  elsif operation is distinct from 'view' then raise exception 'invalid_operation'; end if;
  with ranked as (
    select b.*, rank() over (order by b.worth desc) as place from campus_rich.board b
    where b.shown and b.counts and b.seen_at > now()-interval '30 days'
  )
  select (select coalesce(jsonb_agg(jsonb_build_object('place',r.place,'username',r.handle,'worth',r.worth,'gifted',r.gifted*2>=r.worth and r.gifted>0) order by r.place,r.handle),'[]'::jsonb)
      from (select * from ranked order by place,handle limit 50) r),
    (select r.place from ranked r where r.owner=actor), (select count(*) from ranked)
  into top,place,total;
  select * into me from campus_rich.board b where b.owner=actor;
  return jsonb_build_object('top',top,'players',total,'me',case when me.owner is null then null else
    jsonb_build_object('username',me.handle,'worth',me.worth,'place',place,'shown',me.shown,'held',not me.counts) end);
end $$;
revoke all on function public.campus_rich_v1(text,bigint,boolean) from public, anon;
grant execute on function public.campus_rich_v1(text,bigint,boolean) to authenticated;
commit;
