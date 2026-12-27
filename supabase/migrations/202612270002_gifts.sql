-- Gifts of spending cash from the game's owner. Only the SQL editor can give one; a player can only
-- see and collect their own. The game adds the cash to the student when it is collected.
begin;
create schema campus_gifts;
revoke all on schema campus_gifts from public, anon, authenticated;
create table campus_gifts.gifts (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references auth.users(id) on delete cascade,
  amount bigint not null check(amount between 1 and 50000000),
  note text not null default '' check(char_length(note) <= 120),
  given_at timestamptz not null default clock_timestamp(),
  collected_at timestamptz,
  student text -- which student collected it
);
create index on campus_gifts.gifts(owner);
alter table campus_gifts.gifts enable row level security;
revoke all on all tables in schema campus_gifts from public, anon, authenticated;

-- For the SQL editor: select * from campus_gifts.give('username', 5000000, 'Well done!');
create function campus_gifts.give(username text, amount bigint, note text default '')
returns table(gift uuid, to_player text, cash bigint) language plpgsql set search_path = '' as $$
declare dest uuid; target text := lower(btrim(username, ' @'));
begin
  select a.owner into dest from campus_wallet.accounts a where a.handle=target;
  if dest is null then raise exception 'No player is called %', target; end if;
  return query insert into campus_gifts.gifts(owner,amount,note) values(dest,give.amount,give.note)
    returning gifts.id, target, gifts.amount;
end $$;
revoke all on function campus_gifts.give(text,bigint,text) from public, anon, authenticated;

create function public.campus_gifts_v1(operation text, student_id text default null, gift_id uuid default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid();
begin
  if actor is null or not exists (
    select 1 from auth.users where id=actor and email_confirmed_at is not null
      and deleted_at is null and (banned_until is null or banned_until < now())
  ) then raise exception 'verified_account_required'; end if;
  if student_id is null or student_id !~ '^[A-Za-z0-9-]{8,64}$' then raise exception 'invalid_student'; end if;
  if operation='collect' then
    -- The first student to collect it keeps it. Asking again is harmless, so a lost reply can be retried.
    update campus_gifts.gifts g set collected_at=clock_timestamp(), student=student_id
      where g.id=gift_id and g.owner=actor and g.collected_at is null;
  elsif operation is distinct from 'list' then raise exception 'invalid_operation'; end if;
  -- Waiting gifts, and those this student collected, in case the cash never reached the save.
  return coalesce((select jsonb_agg(jsonb_build_object('id',g.id,'amount',g.amount,'note',g.note,'collected',g.collected_at is not null) order by g.given_at)
    from (select * from campus_gifts.gifts x where x.owner=actor and (x.collected_at is null or x.student=student_id)
      order by x.given_at desc limit 50) g),'[]'::jsonb);
end $$;
revoke all on function public.campus_gifts_v1(text,text,uuid) from public, anon;
grant execute on function public.campus_gifts_v1(text,text,uuid) to authenticated;
commit;
