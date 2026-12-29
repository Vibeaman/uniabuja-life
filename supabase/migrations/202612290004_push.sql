-- Phone notifications: a private message, money, being asked out, and your turn in Ludo. Nothing else.
-- A note waits here for a moment; if the player opens the game first it is dropped. The campus server
-- (server/campus/push.mjs) collects what is due and sends it. At most two a day, three hours apart, and
-- none at night, except a Ludo turn, which only comes in the middle of a game.
-- After running this once, the owner makes the server's key:
--   select campus_push.new_key();     copy the answer into Railway as PUSH_KEY
-- Making another key turns notifications off on every phone until the player opens the game again.
begin;
create schema if not exists campus_push;
revoke all on schema campus_push from public, anon, authenticated;
create table if not exists campus_push.door (only_one boolean primary key default true check(only_one), code text not null); -- never the key itself
create table if not exists campus_push.devices (
  endpoint text primary key,
  owner uuid not null references auth.users(id) on delete cascade,
  p256dh text not null, auth text not null, seen_at timestamptz not null default clock_timestamp()
);
create index if not exists devices_owner on campus_push.devices(owner);
create table if not exists campus_push.players (
  owner uuid primary key references auth.users(id) on delete cascade,
  off text[] not null default '{}', -- the kinds they do not want
  day date, sent integer not null default 0, last_at timestamptz
);
create table if not exists campus_push.notes (
  owner uuid not null references auth.users(id) on delete cascade,
  kind text not null check(kind in ('msg','cash','love')), who text not null default '', amount bigint not null default 0,
  first_at timestamptz not null default clock_timestamp(), last_at timestamptz not null default clock_timestamp(),
  primary key(owner, kind, who)
);
alter table campus_push.door enable row level security;
alter table campus_push.devices enable row level security;
alter table campus_push.players enable row level security;
alter table campus_push.notes enable row level security;
revoke all on all tables in schema campus_push from public, anon, authenticated;

create or replace function campus_push.hash(word text) returns text language sql immutable set search_path = '' as $$ select encode(sha256(convert_to(word,'UTF8')),'hex') $$;
-- The server never sends its key here, only a word worked out from it.
create or replace function campus_push.new_key() returns text language plpgsql set search_path = '' as $$
declare made text;
begin
  loop
    made := campus_push.hash(gen_random_uuid()::text||gen_random_uuid()::text||gen_random_uuid()::text);
    exit when made !~ '^(00000000|ffffffff)';
  end loop;
  insert into campus_push.door(code) values(campus_push.hash(campus_push.hash('campus-push:'||made))) on conflict (only_one) do update set code=excluded.code;
  delete from campus_push.devices d where d.endpoint is not null; -- they only work with the old key
  return made;
end $$;

create or replace function campus_push.note(to_ uuid, kind_ text, from_ uuid, amount_ bigint default 0) returns void language plpgsql security definer set search_path = '' as $$
declare seen timestamptz;
begin
  if not exists(select 1 from campus_push.devices d where d.owner=to_) or exists(select 1 from campus_push.players p where p.owner=to_ and kind_=any(p.off)) then return; end if;
  select n.seen_at into seen from campus_play.now n where n.owner=to_;
  insert into campus_push.notes as n(owner,kind,who,amount) values(to_,kind_,coalesce((select a.handle from campus_wallet.accounts a where a.owner=from_),''),amount_)
    on conflict (owner,kind,who) do update set last_at=clock_timestamp(), amount=excluded.amount+case when seen>n.last_at then 0 else n.amount end;
end $$;
-- Whatever goes wrong here, the message, money or question itself still goes through.
create or replace function campus_push.on_mail() returns trigger language plpgsql security definer set search_path = '' as $$
begin begin perform campus_push.note(new.recipient,'msg',new.sender); exception when others then null; end; return null; end $$;
create or replace function campus_push.on_gift() returns trigger language plpgsql security definer set search_path = '' as $$
begin begin perform campus_push.note(new.owner,'cash',new.sender,new.amount); exception when others then null; end; return null; end $$;
create or replace function campus_push.on_love() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.status='asked' and (tg_op='INSERT' or old.status<>'asked') then begin perform campus_push.note(new.asked,'love',new.asker); exception when others then null; end; end if;
  return null;
end $$;
drop trigger if exists push_mail on campus_mail.messages;
create trigger push_mail after insert on campus_mail.messages for each row execute function campus_push.on_mail();
drop trigger if exists push_gift on campus_gifts.gifts;
create trigger push_gift after insert on campus_gifts.gifts for each row execute function campus_push.on_gift();
drop trigger if exists push_love on campus_love.ties;
create trigger push_love after insert or update of status on campus_love.ties for each row execute function campus_push.on_love();

-- Only the addresses phones and browsers really use, so our server can never be sent anywhere else.
create or replace function campus_push.good(endpoint text) returns boolean language sql immutable set search_path = '' as $$
  select coalesce(char_length(endpoint)<=1000 and endpoint ~ '^https://(fcm\.googleapis\.com|web\.push\.apple\.com|updates\.push\.services\.mozilla\.com|[a-z0-9-]+\.notify\.windows\.com)/[^\s]+$',false) $$;

-- For the player: turn this phone on or off, and choose what they hear about.
create or replace function public.campus_push_v1(operation text, device jsonb default null, off_kinds text[] default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid(); place text := device->>'endpoint';
begin
  if actor is null or not exists (select 1 from auth.users u join campus_wallet.accounts a on a.owner=u.id where u.id=actor and u.email_confirmed_at is not null
    and u.deleted_at is null and (u.banned_until is null or u.banned_until < now())) then raise exception 'verified_account_required'; end if;
  if operation='on' then
    if not campus_push.good(place) or coalesce(device->>'p256dh','') !~ '^[A-Za-z0-9_-]{87}$' or coalesce(device->>'auth','') !~ '^[A-Za-z0-9_-]{22}$' then raise exception 'invalid_device'; end if;
    insert into campus_push.devices as d(endpoint,owner,p256dh,auth) values(place,actor,device->>'p256dh',device->>'auth')
      on conflict (endpoint) do update set owner=excluded.owner, p256dh=excluded.p256dh, auth=excluded.auth, seen_at=clock_timestamp();
    delete from campus_push.devices d where d.owner=actor and d.endpoint not in (select x.endpoint from campus_push.devices x where x.owner=actor order by x.seen_at desc limit 4);
  elsif operation='off' then
    delete from campus_push.devices d where d.owner=actor and d.endpoint=place;
    if not exists(select 1 from campus_push.devices d where d.owner=actor) then delete from campus_push.notes n where n.owner=actor; end if;
  elsif operation='kinds' then
    if off_kinds is null or cardinality(off_kinds)>4 or not off_kinds <@ array['msg','cash','love','ludo'] then raise exception 'invalid_kinds'; end if;
    insert into campus_push.players(owner,off) values(actor,off_kinds) on conflict (owner) do update set off=excluded.off;
    delete from campus_push.notes n where n.owner=actor and n.kind=any(off_kinds);
  elsif operation is distinct from 'view' then raise exception 'invalid_operation'; end if;
  return jsonb_build_object('on',exists(select 1 from campus_push.devices d where d.owner=actor and d.endpoint=place),
    'off',coalesce((select to_jsonb(p.off) from campus_push.players p where p.owner=actor),'[]'::jsonb));
end $$;

create or replace function campus_push.night() returns boolean language sql stable set search_path = '' as $$ select extract(hour from now() at time zone 'Africa/Lagos') not between 7 and 21 $$;
-- One more for this player today? Counts it when the answer is yes.
create or replace function campus_push.spend(who uuid, gap interval) returns boolean language plpgsql set search_path = '' as $$
declare today date := (now() at time zone 'Africa/Lagos')::date;
begin
  insert into campus_push.players(owner) values(who) on conflict do nothing;
  update campus_push.players p set sent=case when p.day=today then p.sent else 0 end+1, day=today, last_at=now()
    where p.owner=who and (p.day is distinct from today or p.sent<2) and (p.last_at is null or p.last_at<=now()-gap);
  return found;
end $$;
create or replace function campus_push.reach(who uuid) returns jsonb language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('endpoint',d.endpoint,'keys',jsonb_build_object('p256dh',d.p256dh,'auth',d.auth))),'[]'::jsonb) from campus_push.devices d where d.owner=who $$;

-- For the campus server only. The word is checked, not a sign-in.
create or replace function public.campus_push_server_v1(word text, operation text, params jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p record; out_ jsonb := '[]'::jsonb; said jsonb; dest uuid;
begin
  if word is null or not exists(select 1 from campus_push.door d where d.code=campus_push.hash(word)) then raise exception 'not_the_server'; end if;
  if operation='gone' then -- the phone took its permission back, or the app was removed
    delete from campus_push.devices d where d.endpoint in (select jsonb_array_elements_text(params->'endpoints')); return '{}'::jsonb;
  end if;
  if operation='ludo' then
    select a.owner into dest from campus_wallet.accounts a where a.handle=params->>'to';
    if dest is null or exists(select 1 from campus_push.players x where x.owner=dest and 'ludo'=any(x.off)) or campus_push.reach(dest)='[]'::jsonb or not campus_push.spend(dest,interval '0') then return '[]'::jsonb; end if;
    return jsonb_build_array(jsonb_build_object('to',campus_push.reach(dest),'notes',jsonb_build_array(jsonb_build_object('kind','ludo','who',params->>'with'))));
  end if;
  if operation is distinct from 'take' then raise exception 'invalid_operation'; end if;
  perform pg_advisory_xact_lock(727104);
  delete from campus_push.notes n where n.first_at<now()-interval '1 day' or exists(select 1 from campus_play.now s where s.owner=n.owner and s.seen_at>n.last_at)
    or not exists(select 1 from campus_push.devices d where d.owner=n.owner);
  if campus_push.night() then return out_; end if; -- they keep until morning
  for p in select n.owner from campus_push.notes n group by n.owner having min(n.first_at)<=now()-interval '90 seconds' order by min(n.first_at) limit 100 loop
    if not campus_push.spend(p.owner,interval '3 hours') then continue; end if;
    select jsonb_agg(jsonb_build_object('kind',n.kind,'who',n.who,'amount',n.amount) order by array_position(array['love','cash','msg'],n.kind), n.last_at desc) into said from campus_push.notes n where n.owner=p.owner;
    delete from campus_push.notes n where n.owner=p.owner;
    out_ := out_ || jsonb_build_object('to',campus_push.reach(p.owner),'notes',said);
  end loop;
  return out_;
end $$;

revoke all on all functions in schema campus_push from public, anon, authenticated;
revoke all on function public.campus_push_v1(text,jsonb,text[]), public.campus_push_server_v1(text,text,jsonb) from public, anon, authenticated;
grant execute on function public.campus_push_v1(text,jsonb,text[]) to authenticated;
grant execute on function public.campus_push_server_v1(text,text,jsonb) to anon;
commit;
