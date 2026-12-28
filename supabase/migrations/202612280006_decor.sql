-- Roommates see the house the way its owner decorated it: where the furniture stands (`spots`).
-- Needs the roommates migration first. Safe to run more than once. No player data is changed.
begin;
alter table campus_home.homes drop constraint if exists homes_room_check;
alter table campus_home.homes add constraint homes_room_check check(octet_length(room::text) <= 4000);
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
          'spots',case when length(home#>>'{room,spots}')<=2400 and home#>>'{room,spots}' ~ '^[a-z0-9~.-]*$' then home#>>'{room,spots}' end,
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
revoke all on function public.campus_home_v1(text,text,jsonb) from public, anon;
grant execute on function public.campus_home_v1(text,text,jsonb) to authenticated;
commit;
