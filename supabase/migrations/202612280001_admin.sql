-- The owner's page (/admin.html): who is online, time played, players, gifts of any size, reports.
-- Every request is checked here against campus_admin.admins, so hiding the page is not what protects it.
-- After running this once, name the owner:  select campus_admin.add('username');
-- Take someone off again:                   select campus_admin.remove('username');
begin;
create schema campus_play;
create schema campus_admin;
revoke all on schema campus_play, campus_admin from public, anon, authenticated;

-- One line per player, refreshed about once a minute while the game is open and on screen.
create table campus_play.now (
  owner uuid primary key references auth.users(id) on delete cascade,
  seen_at timestamptz not null default clock_timestamp(),
  about jsonb not null default '{}'::jsonb check(jsonb_typeof(about)='object' and octet_length(about::text) <= 1200)
);
create table campus_play.days (
  owner uuid not null references auth.users(id) on delete cascade,
  day date not null, -- in Nigeria
  seconds integer not null default 0 check(seconds between 0 and 90000),
  primary key(owner, day)
);
create index on campus_play.days(day);
create table campus_admin.admins (owner uuid primary key references auth.users(id) on delete cascade);
create table campus_admin.log (
  id bigint generated always as identity primary key,
  admin uuid references auth.users(id) on delete set null,
  did text not null, player text not null default '', amount bigint, note text not null default '',
  ticket uuid unique, gift uuid,
  at timestamptz not null default clock_timestamp()
);
alter table campus_play.now enable row level security;
alter table campus_play.days enable row level security;
alter table campus_admin.admins enable row level security;
alter table campus_admin.log enable row level security;
revoke all on all tables in schema campus_play, campus_admin from public, anon, authenticated;

-- Gifts used to stop at 50 million.
alter table campus_gifts.gifts drop constraint gifts_amount_check;
alter table campus_gifts.gifts add constraint gifts_amount_check check(amount between 1 and 1000000000000);

create function campus_admin.add(username text) returns text language plpgsql set search_path = '' as $$
declare who uuid; target text := lower(btrim(username,' @'));
begin
  select a.owner into who from campus_wallet.accounts a where a.handle=target;
  if who is null then raise exception 'No player is called %', target; end if;
  insert into campus_admin.admins values(who) on conflict do nothing;
  return target || ' can open the admin page';
end $$;
create function campus_admin.remove(username text) returns text language plpgsql set search_path = '' as $$
declare target text := lower(btrim(username,' @'));
begin
  delete from campus_admin.admins d using campus_wallet.accounts a where a.owner=d.owner and a.handle=target;
  if not found then raise exception '% is not an admin', target; end if;
  return target || ' can no longer open the admin page';
end $$;

-- The game says "still here". Time counts only between check-ins that follow each other closely, and the
-- clock is the server's, so nobody can claim more time than has really passed.
create function public.campus_ping_v1(about jsonb default '{}'::jsonb) returns void language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid(); last timestamptz; gap integer := 0; tidy jsonb := about;
begin
  if actor is null or not exists (
    select 1 from auth.users where id=actor and email_confirmed_at is not null
      and deleted_at is null and (banned_until is null or banned_until < now())
  ) then raise exception 'verified_account_required'; end if;
  if not exists(select 1 from campus_wallet.accounts a where a.owner=actor) then return; end if;
  if tidy is null or jsonb_typeof(tidy)<>'object' or octet_length(tidy::text) > 1200 then tidy := '{}'::jsonb; end if;
  insert into campus_play.now(owner,seen_at,about) values(actor,clock_timestamp(),tidy) on conflict (owner) do nothing;
  if not found then
    select n.seen_at into last from campus_play.now n where n.owner=actor for update;
    gap := floor(extract(epoch from clock_timestamp()-last));
    if gap < 0 or gap > 150 then gap := 0; end if;
    update campus_play.now n set seen_at=clock_timestamp(), about=tidy where n.owner=actor;
  end if;
  insert into campus_play.days as d(owner,day,seconds) values(actor,(now() at time zone 'Africa/Lagos')::date,gap)
    on conflict (owner,day) do update set seconds=least(90000,d.seconds+excluded.seconds);
end $$;

create function campus_admin.stats() returns jsonb language sql stable set search_path = '' as $$
  with today as (select (now() at time zone 'Africa/Lagos')::date as d),
  time as (
    select x.owner, sum(x.seconds)::bigint as total,
      coalesce(sum(x.seconds) filter (where x.day=t.d),0)::bigint as today,
      coalesce(sum(x.seconds) filter (where x.day>t.d-7),0)::bigint as week
    from campus_play.days x cross join today t group by x.owner
  ),
  people as (
    select a.handle, u.created_at as joined, n.seen_at, n.about, coalesce(n.seen_at > now()-interval '150 seconds',false) as online,
      s.label, s.saved_at, p.worth, p.shown, p.allowed, coalesce(t.today,0) as today, coalesce(t.week,0) as week, coalesce(t.total,0) as total,
      campus_rich.gifts(a.owner) as gifted, (select count(*) from campus_reports.reports r where r.reported=a.owner) as reports
    from campus_wallet.accounts a join auth.users u on u.id=a.owner
      left join campus_play.now n on n.owner=a.owner left join campus_save.students s on s.owner=a.owner
      left join campus_rich.players p on p.owner=a.owner left join time t on t.owner=a.owner
  )
  select jsonb_build_object(
    'at', now(),
    'counts', (select jsonb_build_object(
      'players',count(*), 'online',count(*) filter (where online), 'saved',count(*) filter (where label is not null),
      'new_today',count(*) filter (where (joined at time zone 'Africa/Lagos')::date=(select d from today)),
      'new_week',count(*) filter (where joined > now()-interval '7 days'),
      'played_today',count(*) filter (where (seen_at at time zone 'Africa/Lagos')::date=(select d from today)),
      'worth',coalesce(sum(worth),0)) from people),
    'days', (select coalesce(jsonb_agg(jsonb_build_object('day',g.day,'players',g.players,'seconds',g.seconds) order by g.day desc),'[]'::jsonb)
      from (select x.day, count(*) as players, sum(x.seconds) as seconds from campus_play.days x cross join today t where x.day>t.d-14 group by x.day) g),
    'players', (select coalesce(jsonb_agg(jsonb_build_object('username',q.handle,'joined',q.joined,'seen',q.seen_at,'online',q.online,'about',coalesce(q.about,'{}'::jsonb),
        'label',q.label,'saved',q.saved_at,'worth',q.worth,'shown',q.shown,'allowed',q.allowed,'today',q.today,'week',q.week,'total',q.total,
        'gifted',q.gifted,'reports',q.reports) order by q.online desc, greatest(q.seen_at,q.saved_at) desc nulls last, q.handle),'[]'::jsonb)
      from (select * from people order by online desc, greatest(seen_at,saved_at) desc nulls last limit 1000) q),
    'gifts', (select coalesce(jsonb_agg(jsonb_build_object('id',g.id,'to',b.handle,'from',f.handle,'player',g.sender is not null or g.ticket is not null,'amount',g.amount,'note',g.note,
        'given',g.given_at,'collected',g.collected_at) order by g.given_at desc),'[]'::jsonb)
      from (select * from campus_gifts.gifts order by given_at desc limit 100) g join campus_wallet.accounts b on b.owner=g.owner left join campus_wallet.accounts f on f.owner=g.sender),
    'reports', (select coalesce(jsonb_agg(jsonb_build_object('at',r.made_at,'about',r.reported,'by',r.reporter,'reason',r.reason,'messages',r.messages) order by r.made_at desc),'[]'::jsonb)
      from (select * from campus_reports.latest limit 50) r)
  ) $$;

create function public.campus_admin_v1(operation text, username text default null, amount bigint default null, note text default '', ticket uuid default null, gift_id uuid default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid(); dest uuid; target text := lower(btrim(username,' @')); past campus_admin.log%rowtype; made uuid;
begin
  if actor is null or not exists (
    select 1 from auth.users where id=actor and email_confirmed_at is not null
      and deleted_at is null and (banned_until is null or banned_until < now())
  ) then raise exception 'verified_account_required'; end if;
  if not exists(select 1 from campus_admin.admins d where d.owner=actor) then raise exception 'not_admin'; end if;
  if operation='stats' then return campus_admin.stats(); end if;

  if operation='cancel' then
    delete from campus_gifts.gifts g where g.id=gift_id and g.sender is null and g.ticket is null and g.collected_at is null returning g.owner, g.amount into dest, amount;
    if not found then raise exception 'too_late'; end if;
    insert into campus_admin.log(admin,did,player,amount,gift) values(actor,'cancel',(select a.handle from campus_wallet.accounts a where a.owner=dest),amount,gift_id);
    return campus_admin.stats();
  end if;

  select a.owner into dest from campus_wallet.accounts a where a.handle=target;
  if dest is null then raise exception 'unknown_player'; end if;
  if operation='gift' then
    if amount is null or amount not between 1 and 1000000000000 or ticket is null or char_length(coalesce(note,''))>120 then raise exception 'invalid_gift'; end if;
    perform pg_advisory_xact_lock(727101);
    -- The same ticket is the same gift, so a lost reply can be retried without giving twice.
    select * into past from campus_admin.log l where l.ticket=campus_admin_v1.ticket;
    if found then
      if past.player<>target or past.amount<>campus_admin_v1.amount then raise exception 'ticket_mismatch'; end if;
    else
      insert into campus_gifts.gifts(owner,amount,note) values(dest,campus_admin_v1.amount,coalesce(campus_admin_v1.note,'')) returning id into made;
      insert into campus_admin.log(admin,did,player,amount,note,ticket,gift) values(actor,'gift',target,campus_admin_v1.amount,coalesce(campus_admin_v1.note,''),campus_admin_v1.ticket,made);
    end if;
  elsif operation in ('list_on','list_off') then
    update campus_rich.players p set allowed=case when operation='list_off' then false end where p.owner=dest;
    if not found then raise exception 'not_ranked'; end if;
    insert into campus_admin.log(admin,did,player) values(actor,operation,target);
  else raise exception 'invalid_operation'; end if;
  return campus_admin.stats();
end $$;

revoke all on all functions in schema campus_admin from public, anon, authenticated;
revoke all on function public.campus_ping_v1(jsonb), public.campus_admin_v1(text,text,bigint,text,uuid,uuid) from public, anon;
grant execute on function public.campus_ping_v1(jsonb), public.campus_admin_v1(text,text,bigint,text,uuid,uuid) to authenticated;
commit;
