-- A car other players can see must be one the bank agrees was paid for. Needs the second student migration first.
-- Safe to run more than once.
begin;
alter table campus_bank.students add column if not exists cars text[], add column if not exists camry boolean;
-- What honest players already own is theirs. Anyone with money or things in question is asked again.
update campus_bank.students s set cars=coalesce((select array_agg(substr(k,5) order by k) from jsonb_object_keys(s.assets) k where k like 'car:%' and s.trips=0),'{}') where s.cars is null;
alter table campus_bank.students alter column cars set default '{}', alter column cars set not null;
-- The dealer's prices, the same as in the game.
create or replace function campus_bank.car_price(id text) returns bigint language sql immutable set search_path = '' as $$
  select case id when 'golf' then 650000 when 'corolla' then 850000 when 'muscle' then 2400000 when 'venza' then 5500000 when 'gwagon' then 38000000 when 'camry' then 0 end::bigint $$;
create or replace function public.campus_bank_v1(student_id text, cash bigint, things jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid(); b campus_bank.students%rowtype; worth bigint; own bigint; gifts bigint; rate bigint; grow bigint; cap bigint; used bigint; cut bigint := 0; start_max bigint; first boolean; opening boolean := false; agreed boolean := true; claimed text[]; proven text[];
begin
  if actor is null or not exists (select 1 from auth.users where id=actor and email_confirmed_at is not null
    and deleted_at is null and (banned_until is null or banned_until < now())) then raise exception 'verified_account_required'; end if;
  if student_id is null or student_id !~ '^[A-Za-z0-9-]{8,64}$' then raise exception 'invalid_student'; end if;
  if cash is null or cash not between 0 and 1000000000000 or things is null or jsonb_typeof(things)<>'object' or octet_length(things::text)>12000
    or exists(select 1 from jsonb_each(things) e where e.key !~ '^[a-zA-Z0-9:_-]{1,40}$' or jsonb_typeof(e.value)<>'number' or e.value#>>'{}' !~ '^\d{1,12}$') then raise exception 'invalid_balance'; end if;
  -- A car costs what the dealer charges, whatever a phone says, and a car nobody sells is not a car.
  select coalesce(jsonb_object_agg(e.key,case when e.key like 'car:%' then to_jsonb(campus_bank.car_price(substr(e.key,5))) else e.value end),'{}') into things
    from jsonb_each(things) e where e.key not like 'car:%' or campus_bank.car_price(substr(e.key,5)) is not null;
  select coalesce(array_agg(substr(k,5) order by k),'{}') into claimed from jsonb_object_keys(things) k where k like 'car:%';
  own := coalesce((select sum((e.value#>>'{}')::bigint) from jsonb_each(things) e),0); worth := cash+own;
  perform pg_advisory_xact_lock(hashtextextended('bank:'||actor::text,0)); -- two phones take turns

  select * into b from campus_bank.students s where s.owner=actor and s.student=student_id;
  if b.owner is null then
    select not exists(select 1 from campus_bank.students s where s.owner=actor) into first;
    if (select count(*) from campus_bank.students s where s.owner=actor)>=30 then raise exception 'too_many_students'; end if;
    -- The first student brings what was known before the bank opened. A later one starts like any fresher.
    -- Things count at cost here, but at resale on the old list, so there is some give.
    start_max := case when first then 300000+coalesce((select (o.worth*1.25)::bigint+least(o.worth,3000000) from campus_bank.opening o where o.owner=actor),0) else 150000 end;
    insert into campus_bank.students(owner,student,liquid,wealth,assets,room) values(actor,student_id,0,0,'{}',case when (select count(*) from campus_bank.students s where s.owner=actor)<5 then 250000 else 40000 end) returning * into b;
    b.credit := start_max; opening := true;
  else
    rate := campus_bank.day_rate(b.assets,b.liquid); cap := greatest(250000,14*rate);
    b.room := greatest(b.room,least(cap,b.room+(rate*least(30,extract(epoch from now()-b.synced_at)/86400))::bigint));
  end if;
  -- Gifts and cash from other players that this student has collected.
  with fresh as (update campus_gifts.gifts g set banked_at=clock_timestamp() where g.owner=actor and g.student=student_id and g.collected_at is not null and g.banked_at is null returning g.amount)
    select coalesce(sum(f.amount),0) into gifts from fresh f;
  b.credit := b.credit+gifts;

  grow := worth-b.wealth;
  if grow>0 then
    used := least(grow,b.credit); b.credit := b.credit-used; grow := grow-used;
    -- Far beyond anything honest: none of it is kept, not even the part that would have fitted.
    if grow <= b.room+1000000 then used := least(grow,b.room); b.room := b.room-used; grow := grow-used; end if;
    if grow>0 then cut := least(grow,cash); agreed := grow <= cut; b.held := b.held+cut; b.trips := b.trips+1; worth := worth-grow; end if;
  end if;
  -- When there is more than their cash can answer for, something they claim to own was never paid for. Only what
  -- was already agreed stays agreed. Daddy's Camry comes with the student or not at all.
  if not agreed then things := coalesce((select jsonb_object_agg(e.key,e.value) from jsonb_each(things) e where b.assets ? e.key),'{}'); end if;
  select coalesce(array_agg(c order by c),'{}') into proven from unnest(claimed) c where case when c='camry' then coalesce(b.camry,true) else agreed or c=any(b.cars) end;
  update campus_bank.students s set cars=proven, camry=coalesce(b.camry,'camry'=any(claimed)), liquid=greatest(0,cash-cut), wealth=greatest(0,worth), assets=things, room=b.room,
      credit=case when opening then least(b.credit,gifts) else b.credit end, held=b.held, trips=b.trips, synced_at=clock_timestamp()
    where s.owner=actor and s.student=student_id;
  return jsonb_build_object('cut',cut,'cash',greatest(0,cash-cut),'held',b.held);
end $$;
revoke all on function public.campus_bank_v1(text,bigint,jsonb) from public, anon;
grant execute on function public.campus_bank_v1(text,bigint,jsonb) to authenticated;
-- For the campus server, with the player's own sign-in: which cars to show them in.
create or replace function public.campus_cars_v1() returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce((select to_jsonb(s.cars) from campus_bank.students s where s.owner=auth.uid() and s.student=campus_bank.latest(auth.uid())),'[]'::jsonb) $$;
revoke all on function public.campus_cars_v1() from public, anon;
grant execute on function public.campus_cars_v1() to authenticated;
revoke all on all functions in schema campus_bank from public, anon, authenticated;
commit;
