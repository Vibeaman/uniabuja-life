-- Students stay on campus after their player leaves, and players can see who is active or when they were
-- last on. Needs the messages and admin migrations first. Safe to run more than once.
begin;
-- One small card per player: clothes, hostel or lodge, faculty and department code. No name, money or messages.
create table if not exists campus_play.cards (
  owner uuid primary key references auth.users(id) on delete cascade,
  card jsonb not null check(jsonb_typeof(card)='object' and octet_length(card::text) <= 3000),
  unseen boolean not null default false,
  here boolean not null default true,
  seen_at timestamptz not null default clock_timestamp()
);
create index if not exists cards_seen_at on campus_play.cards(seen_at desc);
alter table campus_play.cards enable row level security;
revoke all on all tables in schema campus_play from public, anon, authenticated;

-- operation 'here': I am playing, and this is my card. 'leave': I have just gone.
-- names: whose status to answer. want_away: also send the students whose players are away (3 days at most).
create or replace function public.campus_around_v1(
  operation text, card jsonb default null, unseen boolean default false,
  names text[] default null, want_away boolean default false
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid(); me text; tidy jsonb; away jsonb := '[]'::jsonb; status jsonb := '{}'::jsonb;
begin
  if operation is null or operation not in ('here','leave') then raise exception 'invalid_operation'; end if;
  select a.handle into me from campus_wallet.accounts a join auth.users u on u.id=a.owner
    where a.owner=actor and u.email_confirmed_at is not null and u.deleted_at is null
      and (u.banned_until is null or u.banned_until < now());
  if me is null then raise exception 'verified_account_required'; end if;
  if operation='leave' then
    update campus_play.cards c set here=false, seen_at=clock_timestamp() where c.owner=actor;
    return '{}'::jsonb;
  end if;
  if card is not null then
    if jsonb_typeof(card)<>'object' or octet_length(card::text) > 6000 then raise exception 'invalid_card'; end if;
    -- Only short option names get through, whatever a changed copy of the game sends.
    select jsonb_build_object(
      'home', case when card->>'home' ~ '^[a-z0-9-]{1,24}$' then card->>'home' end,
      'faculty', case when card->>'faculty' ~ '^[a-z0-9-]{1,24}$' then card->>'faculty' end,
      'dept', case when card->>'dept' ~ '^[A-Za-z0-9]{1,8}$' then card->>'dept' end,
      'look', coalesce((select jsonb_object_agg(q.key,q.value) from (
          select e.key, e.value from jsonb_each(case when jsonb_typeof(card->'look')='object' then card->'look' else '{}'::jsonb end) e
          where e.key ~ '^[A-Za-z]{1,20}$' and jsonb_typeof(e.value)='string' and e.value#>>'{}' ~ '^[A-Za-z0-9-]{1,24}$'
          order by e.key limit 48) q),'{}'::jsonb)) into tidy;
    insert into campus_play.cards as c(owner,card,unseen) values(actor,tidy,coalesce(unseen,false))
      on conflict (owner) do update set card=excluded.card, unseen=excluded.unseen, here=true, seen_at=clock_timestamp();
  end if;

  -- Hidden players, and anyone on either side of a block, are left out of both answers.
  if want_away then
    select coalesce(jsonb_agg(jsonb_build_object('name',q.handle,'ago',q.ago,'card',q.card) order by q.ago,q.handle),'[]'::jsonb) into away from (
      select a.handle, c.card, floor(extract(epoch from clock_timestamp()-c.seen_at))::bigint as ago
      from campus_play.cards c join campus_wallet.accounts a on a.owner=c.owner join auth.users u on u.id=c.owner
        left join campus_mail.settings s on s.owner=c.owner left join campus_mail.settings mine on mine.owner=actor
      where c.owner<>actor and c.seen_at > now()-interval '3 days'
        and (not c.here or c.seen_at < now()-interval '150 seconds')
        and not c.unseen and not coalesce(s.hidden,false)
        and not coalesce(me=any(s.blocked),false) and not coalesce(a.handle=any(mine.blocked),false)
        and u.deleted_at is null and (u.banned_until is null or u.banned_until < now())
      order by c.seen_at desc limit 60) q;
  end if;
  if names is not null then
    if cardinality(names) > 150 then raise exception 'too_many_names'; end if;
    select coalesce(jsonb_object_agg(q.handle,jsonb_build_object('on',q.active,'ago',q.ago)),'{}'::jsonb) into status from (
      select a.handle, coalesce(c.here,true) and t.seen > now()-interval '150 seconds' as active,
        greatest(0,floor(extract(epoch from clock_timestamp()-t.seen)))::bigint as ago
      from campus_wallet.accounts a left join campus_play.cards c on c.owner=a.owner left join campus_play.now n on n.owner=a.owner
        cross join lateral (select greatest(c.seen_at,n.seen_at) as seen) t
        left join campus_mail.settings s on s.owner=a.owner left join campus_mail.settings mine on mine.owner=actor
      where a.handle=any(names) and a.owner<>actor and t.seen is not null
        and not coalesce(c.unseen,false) and not coalesce(s.hidden,false)
        and not coalesce(me=any(s.blocked),false) and not coalesce(a.handle=any(mine.blocked),false)) q;
  end if;
  return jsonb_build_object('away',away,'status',status);
end $$;
revoke all on function public.campus_around_v1(text,jsonb,boolean,text[],boolean) from public, anon;
grant execute on function public.campus_around_v1(text,jsonb,boolean,text[],boolean) to authenticated;
commit;
