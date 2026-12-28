-- The bank. The server keeps its own count of what each student is worth, so editing a save, going back to an
-- old one or changing the phone's clock makes nobody rich. Wealth (cash, savings and what your things cost)
-- may only grow as fast as an honest, hard-working student could earn, plus money the server itself gave.
-- Anything above that is held for the owner to look at. Needs the rich list and players migrations first.
-- Safe to run more than once.
begin;
create schema if not exists campus_bank;
revoke all on schema campus_bank from public, anon, authenticated;
create table if not exists campus_bank.students (
  owner uuid not null references auth.users(id) on delete cascade,
  student text not null check(student ~ '^[A-Za-z0-9-]{8,64}$'),
  liquid bigint not null check(liquid >= 0), -- cash and savings the server agrees with
  wealth bigint not null check(wealth >= 0), -- the same, plus what their things cost
  assets jsonb not null default '{}'::jsonb,
  room bigint not null default 250000 check(room >= 0), -- how much more they may earn right now
  credit bigint not null default 0 check(credit >= 0), -- gifts and payments not yet seen in their save
  held bigint not null default 0 check(held >= 0), -- money nobody could explain
  trips integer not null default 0,
  opened_at timestamptz not null default clock_timestamp(),
  synced_at timestamptz not null default clock_timestamp(),
  primary key(owner, student)
);
create index if not exists students_recent on campus_bank.students(owner, synced_at desc);
-- What players were worth before the bank opened, so an edited save cannot be brought in afterwards.
create table if not exists campus_bank.opening (owner uuid primary key references auth.users(id) on delete cascade, worth bigint not null);
create table if not exists campus_bank.set_up (only_one boolean primary key default true check(only_one), at timestamptz not null default clock_timestamp());
insert into campus_bank.opening(owner,worth) select b.owner, case when b.counts then b.worth else 0 end from campus_rich.board b where not exists(select 1 from campus_bank.set_up);
alter table campus_gifts.gifts add column if not exists banked_at timestamptz;
update campus_gifts.gifts set banked_at=clock_timestamp() where collected_at is not null and banked_at is null and not exists(select 1 from campus_bank.set_up);
insert into campus_bank.set_up default values on conflict do nothing;
alter table campus_bank.students enable row level security;
alter table campus_bank.opening enable row level security;
alter table campus_bank.set_up enable row level security;
revoke all on all tables in schema campus_bank from public, anon, authenticated;

create or replace function campus_bank.latest(player uuid) returns text language sql stable set search_path = '' as $$
  select s.student from campus_bank.students s where s.owner=player order by s.synced_at desc limit 1 $$;
-- A day's honest limit: work and rewards, what their businesses can pay, and savings interest.
create or replace function campus_bank.day_rate(assets jsonb, liquid bigint) returns bigint language sql immutable set search_path = '' as $$
  select (40000 + 0.09*least(620000,coalesce((select sum((e.value#>>'{}')::bigint) from jsonb_each(assets) e where e.key like 'biz:%'),0)) + 0.011*liquid)::bigint $$;

-- cash: spending cash, savings and a payment still on its way. things: what the student owns, at cost.
-- Answers with `cut`: how much must come off, or 0.
create or replace function public.campus_bank_v1(student_id text, cash bigint, things jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid(); b campus_bank.students%rowtype; worth bigint; own bigint; gifts bigint; rate bigint; grow bigint; cap bigint; used bigint; cut bigint := 0; start_max bigint; first boolean; opening boolean := false;
begin
  if actor is null or not exists (select 1 from auth.users where id=actor and email_confirmed_at is not null
    and deleted_at is null and (banned_until is null or banned_until < now())) then raise exception 'verified_account_required'; end if;
  if student_id is null or student_id !~ '^[A-Za-z0-9-]{8,64}$' then raise exception 'invalid_student'; end if;
  if cash is null or cash not between 0 and 1000000000000 or things is null or jsonb_typeof(things)<>'object' or octet_length(things::text)>12000
    or exists(select 1 from jsonb_each(things) e where e.key !~ '^[a-zA-Z0-9:_-]{1,40}$' or jsonb_typeof(e.value)<>'number' or e.value#>>'{}' !~ '^\d{1,12}$') then raise exception 'invalid_balance'; end if;
  own := coalesce((select sum((e.value#>>'{}')::bigint) from jsonb_each(things) e),0); worth := cash+own;
  perform pg_advisory_xact_lock(hashtextextended('bank:'||actor::text,0)); -- two phones take turns

  select * into b from campus_bank.students s where s.owner=actor and s.student=student_id;
  if b.owner is null then
    select not exists(select 1 from campus_bank.students s where s.owner=actor) into first;
    if (select count(*) from campus_bank.students s where s.owner=actor)>=30 then raise exception 'too_many_students'; end if;
    -- The first student brings what was known before the bank opened. A later one starts like any fresher.
    -- Things count at cost here, but at resale on the old list, so there is some give.
    start_max := case when first then 300000+coalesce((select (o.worth*1.25)::bigint+least(o.worth,3000000) from campus_bank.opening o where o.owner=actor),0) else 150000 end;
    insert into campus_bank.students(owner,student,liquid,wealth,assets,room) values(actor,student_id,0,0,'{}',case when first then 250000 else 0 end) returning * into b;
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
    if grow>0 then cut := least(grow,cash); b.held := b.held+cut; b.trips := b.trips+1; worth := worth-grow; end if;
  end if;
  update campus_bank.students s set liquid=greatest(0,cash-cut), wealth=greatest(0,worth), assets=things, room=b.room,
      credit=case when opening then least(b.credit,gifts) else b.credit end, held=b.held, trips=b.trips, synced_at=clock_timestamp()
    where s.owner=actor and s.student=student_id;
  return jsonb_build_object('cut',cut,'cash',greatest(0,cash-cut),'held',b.held);
end $$;
revoke all on function public.campus_bank_v1(text,bigint,jsonb) from public, anon;
grant execute on function public.campus_bank_v1(text,bigint,jsonb) to authenticated;

-- Takes money the server knows about. Everything other players can see or receive goes through here.
create or replace function campus_bank.take(player uuid, amount bigint) returns boolean language plpgsql set search_path = '' as $$
begin
  update campus_bank.students s set liquid=s.liquid-amount, wealth=greatest(0,s.wealth-amount)
    where s.owner=player and s.student=campus_bank.latest(player) and amount>0 and s.liquid>=amount;
  return found;
end $$;

-- Sending cash now needs the money to be there.
create or replace function public.campus_send_v1(username text, amount bigint, ticket uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid(); dest uuid; target text := lower(btrim(username,' @')); past campus_gifts.gifts%rowtype; today bigint; joined timestamptz;
begin
  select u.created_at into joined from auth.users u where u.id=actor and u.email_confirmed_at is not null
    and u.deleted_at is null and (u.banned_until is null or u.banned_until < now());
  if joined is null then raise exception 'verified_account_required'; end if;
  if amount is null or amount not between 100 and 50000 or ticket is null then raise exception 'invalid_transfer'; end if;
  -- One send at a time for each sender, so neither limit nor balance can be raced.
  perform pg_advisory_xact_lock(hashtextextended('bank:'||actor::text,0));
  perform 1 from campus_wallet.accounts a where a.owner=actor for update;
  if not found then raise exception 'register_first'; end if;
  select a.owner into dest from campus_wallet.accounts a where a.handle=target;
  if dest is null then raise exception 'unknown_player'; end if;
  if dest=actor then raise exception 'same_player'; end if;
  select * into past from campus_gifts.gifts g where g.sender=actor and g.ticket=campus_send_v1.ticket;
  if found then
    if past.owner<>dest or past.amount<>campus_send_v1.amount then raise exception 'ticket_mismatch'; end if;
  else
    select coalesce(sum(g.amount),0) into today from campus_gifts.gifts g where g.sender=actor and g.given_at > now()-interval '24 hours';
    -- A pile of new accounts cannot be emptied into one.
    if today+amount > (case when joined > now()-interval '3 days' then 10000 else 100000 end) then raise exception 'daily_limit'; end if;
    if (select coalesce(sum(g.amount),0) from campus_gifts.gifts g where g.owner=dest and g.sender is not null and g.given_at > now()-interval '24 hours')+amount > 200000 then raise exception 'they_are_full'; end if;
    if not campus_bank.take(actor,amount) then raise exception 'not_enough'; end if;
    insert into campus_gifts.gifts(owner,amount,sender,ticket) values(dest,campus_send_v1.amount,actor,campus_send_v1.ticket);
  end if;
  return jsonb_build_object('sent',true);
end $$;
revoke all on function public.campus_send_v1(text,bigint,uuid) from public, anon;
grant execute on function public.campus_send_v1(text,bigint,uuid) to authenticated;

-- Campus Ballers ranks what the bank agrees with, whatever a phone says.
create or replace function campus_bank.agree() returns trigger language plpgsql set search_path = '' as $$
declare known bigint;
begin
  select s.wealth into known from campus_bank.students s where s.owner=new.owner and s.student=campus_bank.latest(new.owner);
  if known is not null then new.worth := least(new.worth,known); end if;
  return new;
end $$;
drop trigger if exists bank_agrees on campus_rich.players;
create trigger bank_agrees before insert or update on campus_rich.players for each row execute function campus_bank.agree();

-- For the owner, in the SQL editor.  select * from campus_bank.watch;   then, for an honest player:
-- select campus_bank.release('username');   gives back what was held, as a gift they collect in the game.
create or replace view campus_bank.watch as select a.handle, b.held, b.trips as times, b.liquid as cash, b.wealth, b.synced_at as last_seen
  from campus_bank.students b join campus_wallet.accounts a on a.owner=b.owner where b.held>0 order by b.held desc;
create or replace function campus_bank.release(username text) returns text language plpgsql set search_path = '' as $$
declare who uuid; total bigint; target text := lower(btrim(username,' @'));
begin
  select a.owner into who from campus_wallet.accounts a where a.handle=target; if who is null then return 'No player has that username.'; end if;
  perform pg_advisory_xact_lock(hashtextextended('bank:'||who::text,0));
  select coalesce(sum(b.held),0) into total from campus_bank.students b where b.owner=who; if total=0 then return 'Nothing is held for '||target||'.'; end if;
  if total>50000000 then return 'More than 50 million is held. Give it with campus_gifts.give in parts if you are sure.'; end if;
  perform campus_gifts.give(target,total,'Checked. This is yours.'); update campus_bank.students b set held=0 where b.owner=who;
  return target||' can collect '||total||' in the game.';
end $$;
revoke all on campus_bank.watch from public, anon, authenticated;
revoke all on all functions in schema campus_bank from public, anon, authenticated;
commit;
