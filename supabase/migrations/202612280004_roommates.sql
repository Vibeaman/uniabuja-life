-- Real players living in one house off campus. The host's house is shared; a guest keeps their own place
-- to go back to. Needs the away migration first. Safe to run more than once.
begin;
create schema if not exists campus_home;
revoke all on schema campus_home from public, anon, authenticated;
create table if not exists campus_home.homes (
  host uuid primary key references auth.users(id) on delete cascade,
  -- Only people who live there are told this. It changes whenever somebody moves out.
  id uuid not null default gen_random_uuid(),
  area text not null check(area in ('giri','iddo','gwagwalada')),
  type text not null check(type in ('faceme','selfcon','mini','flat','duplex')),
  room jsonb not null default '{}'::jsonb check(octet_length(room::text) <= 1500),
  updated_at timestamptz not null default clock_timestamp()
);
create table if not exists campus_home.ties (
  host uuid not null references campus_home.homes(host) on delete cascade,
  guest uuid not null references auth.users(id) on delete cascade,
  status text not null check(status in ('invited','asked','in')), -- the host invited, the guest asked, or living there
  slot integer check(slot between 1 and 3),
  made_at timestamptz not null default clock_timestamp(),
  primary key(host, guest), check(host<>guest), check((status='in') = (slot is not null))
);
create unique index if not exists ties_one_home on campus_home.ties(guest) where status='in';
create unique index if not exists ties_one_bed on campus_home.ties(host, slot) where status='in';
create index if not exists ties_guest on campus_home.ties(guest);
alter table campus_home.homes enable row level security;
alter table campus_home.ties enable row level security;
revoke all on all tables in schema campus_home from public, anon, authenticated;

create or replace function campus_home.beds(type text) returns integer language sql immutable set search_path = '' as $$
  select case type when 'flat' then 2 when 'duplex' then 3 else 1 end $$;
create or replace function campus_home.apart(a uuid, b uuid) returns boolean language sql stable set search_path = '' as $$
  select exists(select 1 from campus_mail.settings s join campus_wallet.accounts w on w.owner=case when s.owner=a then b else a end
    where s.owner in (a,b) and w.handle=any(s.blocked)) $$;

-- What one player may know about their home, invitations and requests.
create or replace function campus_home.view(actor uuid) returns jsonb language sql stable set search_path = '' as $$
  with mine as (select h.* from campus_home.homes h where h.host=coalesce((select t.host from campus_home.ties t where t.guest=actor and t.status='in'), actor)),
  people as (
    select m.host as owner, 0 as slot from mine m union all
    select t.guest, t.slot from campus_home.ties t join mine m on m.host=t.host where t.status='in'
  )
  select jsonb_build_object(
    'home', (select jsonb_build_object('id',m.id,'host',a.handle,'mine',m.host=actor,'area',m.area,'type',m.type,'room',m.room,'beds',campus_home.beds(m.type),
        'slot',(select p.slot from people p where p.owner=actor)) from mine m join campus_wallet.accounts a on a.owner=m.host),
    'mates', (select coalesce(jsonb_agg(jsonb_build_object('name',a.handle,'slot',p.slot,'card',coalesce(c.card,'{}'::jsonb),
        'on',case when coalesce(c.unseen,false) then null else coalesce(c.here and c.seen_at > now()-interval '150 seconds',false) end,
        'ago',case when coalesce(c.unseen,false) then null else floor(extract(epoch from clock_timestamp()-c.seen_at))::bigint end) order by p.slot),'[]'::jsonb)
      from people p join campus_wallet.accounts a on a.owner=p.owner left join campus_play.cards c on c.owner=p.owner where p.owner<>actor),
    'asks', (select coalesce(jsonb_agg(jsonb_build_object('name',a.handle,'kind',t.status,'area',h.area,'type',h.type) order by t.made_at desc),'[]'::jsonb)
      from campus_home.ties t join campus_home.homes h on h.host=t.host
        join campus_wallet.accounts a on a.owner=case when t.guest=actor then t.host else t.guest end
      where (t.guest=actor and t.status='invited' or t.host=actor and t.status='asked') and not campus_home.apart(t.host,t.guest)),
    'sent', (select coalesce(jsonb_agg(jsonb_build_object('name',a.handle,'kind',t.status) order by t.made_at desc),'[]'::jsonb)
      from campus_home.ties t join campus_wallet.accounts a on a.owner=case when t.guest=actor then t.host else t.guest end
      where t.guest=actor and t.status='asked' or t.host=actor and t.status='invited')) $$;

-- sync: `home` is my own house, or {} when I have none. invite / ask / accept / decline / leave / remove take a username.
create or replace function public.campus_home_v1(operation text, username text default null, home jsonb default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid(); me text; other uuid; target text := lower(btrim(username,' @')); living uuid; h campus_home.homes%rowtype;
  t campus_home.ties%rowtype; bed integer; tidy jsonb;
begin
  select a.handle into me from campus_wallet.accounts a join auth.users u on u.id=a.owner
    where a.owner=actor and u.email_confirmed_at is not null and u.deleted_at is null and (u.banned_until is null or u.banned_until < now());
  if me is null then raise exception 'verified_account_required'; end if;
  if operation is null or operation not in ('sync','invite','ask','accept','decline','leave','remove') then raise exception 'invalid_operation'; end if;
  perform pg_advisory_xact_lock(727102); -- small and rare changes, one at a time, so a bed is never given twice
  -- Blocking someone you live with ends it.
  delete from campus_home.ties x where (x.host=actor or x.guest=actor) and campus_home.apart(x.host,x.guest);
  select x.host into living from campus_home.ties x where x.guest=actor and x.status='in';

  if operation='sync' then
    if living is null and home is not null then
      if home->>'area' in ('giri','iddo','gwagwalada') and home->>'type' in ('faceme','selfcon','mini','flat','duplex') then
        select jsonb_build_object('layout',case when home#>>'{room,layout}' ~ '^[a-z]{1,12}$' then home#>>'{room,layout}' end,'wall',case when home#>>'{room,wall}' ~ '^[a-z]{1,12}$' then home#>>'{room,wall}' end,
          'equipped',coalesce((select jsonb_object_agg(q.key,q.value) from (select e.key,e.value from jsonb_each(case when jsonb_typeof(home#>'{room,equipped}')='object' then home#>'{room,equipped}' else '{}'::jsonb end) e
            where e.key ~ '^[a-z]{1,12}$' and jsonb_typeof(e.value)='string' and e.value#>>'{}' ~ '^[a-z0-9-]{1,24}$' limit 16) q),'{}'::jsonb)) into tidy;
        insert into campus_home.homes as x(host,area,type,room) values(actor,home->>'area',home->>'type',tidy)
          on conflict (host) do update set area=excluded.area, type=excluded.type, room=excluded.room, updated_at=clock_timestamp();
        -- A smaller house: the last to arrive go back to their own places.
        delete from campus_home.ties x where x.host=actor and x.slot > campus_home.beds(home->>'type');
      else delete from campus_home.homes x where x.host=actor; end if;
    end if;
    return campus_home.view(actor);
  end if;

  if operation='leave' then
    delete from campus_home.ties x where x.guest=actor and x.status='in';
    if living is not null then update campus_home.homes x set id=gen_random_uuid() where x.host=living; end if;
    return campus_home.view(actor);
  end if;

  select a.owner into other from campus_wallet.accounts a where a.handle=target;
  if other is null or other=actor or campus_home.apart(actor,other) then return campus_home.view(actor) || jsonb_build_object('why','unavailable'); end if;

  if operation in ('invite','ask') then
    if exists(select 1 from campus_mail.settings s where s.owner=other and s.hidden) then return campus_home.view(actor) || jsonb_build_object('why','unavailable'); end if;
    if (select count(*) from campus_home.ties x where (x.host=actor and x.status='invited') or (x.guest=actor and x.status='asked'))>=10 then return campus_home.view(actor) || jsonb_build_object('why','too_many'); end if;
    select * into h from campus_home.homes x where x.host=case when operation='invite' then actor else other end;
    if h.host is null or (operation='invite' and living is not null) then return campus_home.view(actor) || jsonb_build_object('why','no_house'); end if;
    if (select count(*) from campus_home.ties x where x.host=h.host and x.status='in')>=campus_home.beds(h.type) then return campus_home.view(actor) || jsonb_build_object('why','full'); end if;
    insert into campus_home.ties as x(host,guest,status) values(h.host,case when operation='invite' then other else actor end,case when operation='invite' then 'invited' else 'asked' end)
      on conflict (host,guest) do nothing;
    -- Both of you asked: that is a yes.
    select * into t from campus_home.ties x where x.host=h.host and x.guest=case when operation='invite' then other else actor end;
    if not ((operation='invite' and t.status='asked') or (operation='ask' and t.status='invited')) then return campus_home.view(actor); end if;
    operation := 'accept';
  end if;

  if operation in ('decline','remove') then
    delete from campus_home.ties x where (x.host=actor and x.guest=other) or (x.guest=actor and x.host=other and x.status<>'in') returning * into t;
    if t.status='in' then update campus_home.homes x set id=gen_random_uuid() where x.host=actor; end if;
    return campus_home.view(actor);
  end if;

  -- accept: a guest takes an invitation, or a host lets someone in.
  select * into t from campus_home.ties x where x.host=other and x.guest=actor and x.status='invited' or x.host=actor and x.guest=other and x.status in ('asked','invited') limit 1;
  if t.host is null or (t.host=actor and t.status='invited' and not exists(select 1 from campus_home.ties x where x.host=actor and x.guest=other and x.status='asked')) then
    return campus_home.view(actor) || jsonb_build_object('why','gone'); end if;
  select * into h from campus_home.homes x where x.host=t.host;
  if exists(select 1 from campus_home.ties x where x.guest=t.guest and x.status='in') or exists(select 1 from campus_home.ties x where x.guest=t.host and x.status='in') then
    return campus_home.view(actor) || jsonb_build_object('why','has_home'); end if;
  if exists(select 1 from campus_home.ties x where x.host=t.guest and x.status='in') then return campus_home.view(actor) || jsonb_build_object('why','has_guests'); end if;
  select min(g) into bed from generate_series(1,campus_home.beds(h.type)) g where not exists(select 1 from campus_home.ties x where x.host=t.host and x.slot=g);
  if bed is null then return campus_home.view(actor) || jsonb_build_object('why','full'); end if;
  update campus_home.ties x set status='in', slot=bed, made_at=clock_timestamp() where x.host=t.host and x.guest=t.guest;
  delete from campus_home.ties x where x.guest=t.guest and x.status<>'in';
  delete from campus_home.ties x where x.host=t.guest;
  return campus_home.view(actor);
end $$;
revoke all on all functions in schema campus_home from public, anon, authenticated;
revoke all on function public.campus_home_v1(text,text,jsonb) from public, anon;
grant execute on function public.campus_home_v1(text,text,jsonb) to authenticated;
commit;
