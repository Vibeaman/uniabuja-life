-- Real players dating. Only accounts that said they are 18 or older and switched dating on can take part.
-- Nobody is told why another player cannot be asked. Needs the away migration first. Safe to run more than once.
begin;
create schema if not exists campus_love;
revoke all on schema campus_love from public, anon, authenticated;
create table if not exists campus_love.people (
  owner uuid primary key references auth.users(id) on delete cascade,
  adult boolean not null, -- the answer to "Are you 18 or older?". A no cannot be changed from the game.
  open boolean not null default false,
  gift_on date, date_on date, answered_at timestamptz not null default clock_timestamp(),
  check(adult or not open)
);
create table if not exists campus_love.ties (
  asker uuid not null references campus_love.people(owner) on delete cascade,
  asked uuid not null references campus_love.people(owner) on delete cascade,
  status text not null check(status in ('asked','no','together')),
  made_at timestamptz not null default clock_timestamp(),
  points integer not null default 0 check(points between 0 and 1000000),
  date_by uuid, date_spot text check(date_spot in ('cafe','movie','shawarma','view')), date_at timestamptz,
  primary key(asker, asked), check(asker<>asked)
);
create index if not exists ties_asked on campus_love.ties(asked);
create table if not exists campus_love.notes (
  id bigint generated always as identity primary key,
  owner uuid not null references campus_love.people(owner) on delete cascade,
  who text not null, kind text not null check(kind in ('yes','ended','gift','went')), item text,
  made_at timestamptz not null default clock_timestamp()
);
create index if not exists notes_owner on campus_love.notes(owner, id);
alter table campus_love.people enable row level security;
alter table campus_love.ties enable row level security;
alter table campus_love.notes enable row level security;
revoke all on all tables in schema campus_love from public, anon, authenticated;

create or replace function campus_love.apart(a uuid, b uuid) returns boolean language sql stable set search_path = '' as $$
  select exists(select 1 from campus_mail.settings s join campus_wallet.accounts w on w.owner=case when s.owner=a then b else a end
    where s.owner in (a,b) and w.handle=any(s.blocked)) $$;
create or replace function campus_love.partner(x uuid) returns uuid language sql stable set search_path = '' as $$
  select case when t.asker=x then t.asked else t.asker end from campus_love.ties t where x in (t.asker,t.asked) and t.status='together' limit 1 $$;

create or replace function campus_love.view(actor uuid) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'me', coalesce((select case when not p.adult then 'under' when p.open then 'open' else 'closed' end from campus_love.people p where p.owner=actor),'new'),
    'gifted', exists(select 1 from campus_love.people p where p.owner=actor and p.gift_on=(now() at time zone 'Africa/Lagos')::date),
    'dated', exists(select 1 from campus_love.people p where p.owner=actor and p.date_on=(now() at time zone 'Africa/Lagos')::date),
    'with', (select jsonb_build_object('name',a.handle,'points',t.points,'days',greatest(0,floor(extract(epoch from now()-t.made_at)/86400))::integer,
        'date',case when t.date_at > now()-interval '1 day' then jsonb_build_object('spot',t.date_spot,'mine',t.date_by=actor) end)
      from campus_love.ties t join campus_wallet.accounts a on a.owner=case when t.asker=actor then t.asked else t.asker end
      where actor in (t.asker,t.asked) and t.status='together'),
    'asks', (select coalesce(jsonb_agg(a.handle order by t.made_at desc),'[]'::jsonb) from campus_love.ties t join campus_wallet.accounts a on a.owner=t.asker
      where t.asked=actor and t.status='asked' and not campus_love.apart(t.asker,t.asked)),
    'sent', (select coalesce(jsonb_agg(a.handle order by t.made_at desc),'[]'::jsonb) from campus_love.ties t join campus_wallet.accounts a on a.owner=t.asked
      where t.asker=actor and t.status='asked'),
    'notes', (select coalesce(jsonb_agg(jsonb_build_object('id',n.id,'who',n.who,'kind',n.kind,'item',n.item) order by n.id),'[]'::jsonb)
      from (select * from campus_love.notes x where x.owner=actor order by x.id limit 30) n)) $$;

-- Ends a relationship and tells the other person.
create or replace function campus_love.finish(actor uuid) returns void language plpgsql set search_path = '' as $$
declare other uuid := campus_love.partner(actor);
begin
  if other is null then return; end if;
  delete from campus_love.ties t where t.status='together' and actor in (t.asker,t.asked);
  insert into campus_love.notes(owner,who,kind) select other,a.handle,'ended' from campus_wallet.accounts a where a.owner=actor;
end $$;

-- sync / open (item: yes or no) / close / ask / accept / decline / cancel / end / gift (item) / date (item: spot) / go / nogo / look.
-- `seen` is the last note the student already has.
create or replace function public.campus_love_v1(operation text, username text default null, item text default null, seen bigint default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid(); me text; mine campus_love.people%rowtype; other uuid; target text := lower(btrim(username,' @')); pair campus_love.ties%rowtype;
  today date := (now() at time zone 'Africa/Lagos')::date; love uuid; tag text;
begin
  select a.handle into me from campus_wallet.accounts a join auth.users u on u.id=a.owner
    where a.owner=actor and u.email_confirmed_at is not null and u.deleted_at is null and (u.banned_until is null or u.banned_until < now());
  if me is null then raise exception 'verified_account_required'; end if;
  if operation is null or operation not in ('sync','open','close','ask','accept','decline','cancel','end','gift','date','go','nogo','look') then raise exception 'invalid_operation'; end if;
  perform pg_advisory_xact_lock(727103); -- one at a time, so nobody ends up with two partners
  if seen is not null then delete from campus_love.notes n where n.owner=actor and n.id<=seen; end if;

  if operation='open' then
    if item is null or item not in ('yes','no') then raise exception 'invalid_answer'; end if;
    insert into campus_love.people(owner,adult,open) values(actor,item='yes',item='yes') on conflict (owner) do nothing;
    update campus_love.people p set open=true where p.owner=actor and p.adult and item='yes';
    return campus_love.view(actor);
  end if;
  select * into mine from campus_love.people p where p.owner=actor;
  if mine.owner is null or not mine.open then
    return campus_love.view(actor) || case when operation in ('sync','close') then '{}'::jsonb else jsonb_build_object('why','closed') end; end if;

  love := campus_love.partner(actor);
  if love is not null and campus_love.apart(actor,love) then perform campus_love.finish(actor); love := null; end if; -- blocking ends it
  if operation='sync' then return campus_love.view(actor); end if;
  if operation='end' then perform campus_love.finish(actor); return campus_love.view(actor); end if;
  if operation='close' then
    perform campus_love.finish(actor);
    delete from campus_love.ties t where actor in (t.asker,t.asked) and t.status='asked';
    update campus_love.people p set open=false where p.owner=actor;
    return campus_love.view(actor);
  end if;

  if operation in ('gift','date','go','nogo') then
    if love is null then return campus_love.view(actor) || jsonb_build_object('why','single'); end if;
    select * into pair from campus_love.ties t where t.status='together' and actor in (t.asker,t.asked);
    if operation='gift' then
      if item is null or item not in ('flowers','chocolate','food','perfume') then raise exception 'invalid_gift'; end if;
      if mine.gift_on=today then return campus_love.view(actor) || jsonb_build_object('why','today'); end if;
      update campus_love.people p set gift_on=today where p.owner=actor;
      update campus_love.ties t set points=t.points+2 where t.asker=pair.asker and t.asked=pair.asked;
      insert into campus_love.notes(owner,who,kind,item) values(love,me,'gift',item);
    elsif operation='date' then
      if item is null or item not in ('cafe','movie','shawarma','view') then raise exception 'invalid_spot'; end if;
      if exists(select 1 from campus_love.people p where p.owner in (actor,love) and p.date_on=today) then return campus_love.view(actor) || jsonb_build_object('why','today'); end if;
      if pair.date_at > now()-interval '1 day' and pair.date_by<>actor then return campus_love.view(actor) || jsonb_build_object('why','waiting'); end if;
      update campus_love.ties t set date_by=actor, date_spot=item, date_at=now() where t.asker=pair.asker and t.asked=pair.asked;
    else
      if pair.date_at is null or pair.date_at <= now()-interval '1 day' or (operation='go' and pair.date_by=actor) then return campus_love.view(actor) || jsonb_build_object('why','gone'); end if;
      update campus_love.ties t set date_by=null, date_spot=null, date_at=null, points=t.points+case when operation='go' then 5 else 0 end where t.asker=pair.asker and t.asked=pair.asked;
      if operation='go' then
        update campus_love.people p set date_on=today where p.owner in (actor,love);
        insert into campus_love.notes(owner,who,kind,item) values(love,me,'went',pair.date_spot);
      end if;
    end if;
    return campus_love.view(actor);
  end if;

  select a.owner into other from campus_wallet.accounts a where a.handle=target;
  if other is null or other=actor then return campus_love.view(actor) || jsonb_build_object('why','unavailable'); end if;
  if operation in ('decline','cancel') then
    -- A no lasts a week before the same person can ask again.
    if operation='decline' then update campus_love.ties t set status='no', made_at=clock_timestamp() where t.asker=other and t.asked=actor and t.status='asked';
    else delete from campus_love.ties t where t.asker=actor and t.asked=other and t.status='asked'; end if;
    return campus_love.view(actor);
  end if;
  -- The same answer for everyone who cannot be asked: under 18, never answered, switched off, hidden or blocked.
  if campus_love.apart(actor,other) or not exists(select 1 from campus_love.people p where p.owner=other and p.adult and p.open)
    or exists(select 1 from campus_mail.settings s where s.owner=other and s.hidden) then return campus_love.view(actor) || jsonb_build_object('why','unavailable'); end if;
  if operation='look' then
    select a.handle into tag from campus_wallet.accounts a where a.owner=campus_love.partner(other);
    return campus_love.view(actor) || jsonb_build_object('look',jsonb_build_object('name',target,'with',tag));
  end if;

  if love is not null then return campus_love.view(actor) || jsonb_build_object('why','taken'); end if;
  if campus_love.partner(other) is not null then return campus_love.view(actor) || jsonb_build_object('why','they_taken'); end if;
  if operation='ask' and not exists(select 1 from campus_love.ties t where t.asker=other and t.asked=actor and t.status='asked') then
    if (select count(*) from campus_love.ties t where t.asker=actor and t.status='asked')>=5 then return campus_love.view(actor) || jsonb_build_object('why','too_many'); end if;
    if exists(select 1 from campus_love.ties t where t.asker=actor and t.asked=other and t.status='no' and t.made_at > now()-interval '7 days') then return campus_love.view(actor) || jsonb_build_object('why','later'); end if;
    insert into campus_love.ties as t(asker,asked,status) values(actor,other,'asked') on conflict (asker,asked) do update set status='asked', made_at=case when t.status='no' then clock_timestamp() else t.made_at end;
    return campus_love.view(actor);
  end if;
  -- accept, or both of you asked.
  update campus_love.ties t set status='together', made_at=clock_timestamp(), points=0 where t.asker=other and t.asked=actor and t.status='asked';
  if not found then return campus_love.view(actor) || jsonb_build_object('why','gone'); end if;
  delete from campus_love.ties t where t.status<>'together' and (t.asker in (actor,other) and t.status='asked' or t.asked in (actor,other) and t.status='asked' or t.asker=actor and t.asked=other);
  insert into campus_love.notes(owner,who,kind) values(other,me,'yes');
  return campus_love.view(actor);
end $$;

-- For the owner, in the SQL editor only: someone tapped the wrong answer. They are asked again.
create or replace function campus_love.reset(username text) returns text language plpgsql set search_path = '' as $$
declare who uuid;
begin
  select a.owner into who from campus_wallet.accounts a where a.handle=lower(btrim(username,' @'));
  if who is null then return 'No player has that username.'; end if;
  perform campus_love.finish(who); delete from campus_love.people p where p.owner=who;
  return 'Done. They will be asked for their age again.';
end $$;
revoke all on all functions in schema campus_love from public, anon, authenticated;
revoke all on function public.campus_love_v1(text,text,text,bigint) from public, anon;
grant execute on function public.campus_love_v1(text,text,text,bigint) to authenticated;
commit;
