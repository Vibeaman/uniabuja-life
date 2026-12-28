-- The owner's page (/admin): who is online, time played, players, gifts of any size, reports.
-- It opens with a code. The code is checked here, never in the page, and wrong tries lock the door for longer
-- each time. After running this once, the owner chooses the code (4 to 12 digits):
--   select campus_admin.set_code('....');     changing it also shuts the page on every device
--   select campus_admin.unlock();             if wrong tries have locked it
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
create table campus_admin.door (
  only_one boolean primary key default true check(only_one),
  salt text not null, code text not null, -- never the code itself
  wrong integer not null default 0, shut_until timestamptz
);
create table campus_admin.passes (pass text primary key, until timestamptz not null, made_at timestamptz not null default clock_timestamp()); -- one per device, hashed
create table campus_admin.log (
  id bigint generated always as identity primary key,
  did text not null, player text not null default '', amount bigint, note text not null default '',
  ticket uuid unique, gift uuid,
  at timestamptz not null default clock_timestamp()
);
alter table campus_play.now enable row level security;
alter table campus_play.days enable row level security;
alter table campus_admin.door enable row level security;
alter table campus_admin.passes enable row level security;
alter table campus_admin.log enable row level security;
revoke all on all tables in schema campus_play, campus_admin from public, anon, authenticated;

-- Gifts used to stop at 50 million.
alter table campus_gifts.gifts drop constraint gifts_amount_check;
alter table campus_gifts.gifts add constraint gifts_amount_check check(amount between 1 and 1000000000000);

create function campus_admin.hash(word text) returns text language sql immutable set search_path = '' as $$ select encode(sha256(convert_to(word,'UTF8')),'hex') $$;
create function campus_admin.set_code(code text) returns text language plpgsql set search_path = '' as $$
declare fresh text := gen_random_uuid()::text;
begin
  if code is null or code !~ '^[0-9]{4,12}$' then raise exception 'Use 4 to 12 digits'; end if;
  if code ~ '^(.)\1+$' or position(code in '01234567890123')>0 or position(code in '32109876543210')>0 then raise exception 'That code is too easy to guess. Choose another'; end if;
  insert into campus_admin.door(salt,code) values(fresh,campus_admin.hash(fresh||set_code.code))
    on conflict (only_one) do update set salt=excluded.salt, code=excluded.code, wrong=0, shut_until=null;
  delete from campus_admin.passes p where p.pass is not null;
  return 'The new code works now';
end $$;
create function campus_admin.unlock() returns text language plpgsql set search_path = '' as $$
begin update campus_admin.door d set wrong=0, shut_until=null where d.only_one; return 'Unlocked'; end $$;

-- Five tries, then a wait of 15 minutes that doubles with every further wrong try, up to a day. Only the right
-- code clears it. It answers rather than failing, because a failed call would forget the wrong try.
create function public.campus_admin_open_v1(code text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare d campus_admin.door%rowtype; fresh text;
begin
  select * into d from campus_admin.door where only_one for update;
  if not found then return jsonb_build_object('why','no_code'); end if;
  if d.shut_until > clock_timestamp() then return jsonb_build_object('why','shut','wait',ceil(extract(epoch from d.shut_until-clock_timestamp()))); end if;
  if code is null or char_length(code)>40 or campus_admin.hash(d.salt||code)<>d.code then
    d.wrong := d.wrong+1;
    d.shut_until := case when d.wrong>=5 then clock_timestamp()+least(interval '1 day', interval '15 minutes'*power(2,least(d.wrong-5,10))) end;
    update campus_admin.door x set wrong=d.wrong, shut_until=d.shut_until where x.only_one;
    return jsonb_build_object('why',case when d.wrong>=5 then 'shut' else 'wrong' end,'left',greatest(0,5-d.wrong),'wait',coalesce(ceil(extract(epoch from d.shut_until-clock_timestamp())),0));
  end if;
  update campus_admin.door x set wrong=0, shut_until=null where x.only_one;
  delete from campus_admin.passes p where p.until < now();
  fresh := gen_random_uuid()::text||gen_random_uuid()::text;
  insert into campus_admin.passes(pass,until) values(campus_admin.hash(fresh),now()+interval '30 days');
  return jsonb_build_object('pass',fresh,'wrong',d.wrong);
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

create function public.campus_admin_v1(pass text, operation text, username text default null, amount bigint default null, note text default '', ticket uuid default null, gift_id uuid default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare dest uuid; target text := lower(btrim(username,' @')); past campus_admin.log%rowtype; made uuid;
begin
  update campus_admin.passes p set until=now()+interval '30 days' where p.pass=campus_admin.hash(campus_admin_v1.pass) and p.until > now();
  if not found then raise exception 'not_admin'; end if;
  if operation='leave' then delete from campus_admin.passes p where p.pass=campus_admin.hash(campus_admin_v1.pass); return '{}'::jsonb; end if;
  if operation='stats' then return campus_admin.stats(); end if;

  if operation='cancel' then
    delete from campus_gifts.gifts g where g.id=gift_id and g.sender is null and g.ticket is null and g.collected_at is null returning g.owner, g.amount into dest, amount;
    if not found then raise exception 'too_late'; end if;
    insert into campus_admin.log(did,player,amount,gift) values('cancel',(select a.handle from campus_wallet.accounts a where a.owner=dest),amount,gift_id);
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
      insert into campus_admin.log(did,player,amount,note,ticket,gift) values('gift',target,campus_admin_v1.amount,coalesce(campus_admin_v1.note,''),campus_admin_v1.ticket,made);
    end if;
  elsif operation in ('list_on','list_off') then
    update campus_rich.players p set allowed=case when operation='list_off' then false end where p.owner=dest;
    if not found then raise exception 'not_ranked'; end if;
    insert into campus_admin.log(did,player) values(operation,target);
  else raise exception 'invalid_operation'; end if;
  return campus_admin.stats();
end $$;

revoke all on all functions in schema campus_admin from public, anon, authenticated;
revoke all on function public.campus_ping_v1(jsonb), public.campus_admin_open_v1(text), public.campus_admin_v1(text,text,text,bigint,text,uuid,uuid) from public, anon;
grant execute on function public.campus_ping_v1(jsonb) to authenticated;
-- The code and the pass guard these two, not a player sign-in.
grant execute on function public.campus_admin_open_v1(text), public.campus_admin_v1(text,text,text,bigint,text,uuid,uuid) to anon, authenticated;
commit;
