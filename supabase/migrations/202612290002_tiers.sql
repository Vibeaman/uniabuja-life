-- Tiers: the longer somebody has been here and the more they have really played, the more spending cash they can
-- send and receive in 24 hours. New accounts stay small, so a pile of them cannot be emptied into one.
-- Needs the admin (play time) and bank migrations first. Safe to run more than once.
begin;

create or replace function campus_bank.tiers() returns table(tier int, days int, hours int, send bigint, receive bigint)
language sql immutable set search_path = '' as $$
  values (1,0,0,10000::bigint,200000::bigint), (2,3,2,100000,500000), (3,7,10,500000,2000000), (4,30,40,2000000,10000000) $$;

-- Whole hours really spent in the game, as the server counted them.
create or replace function campus_bank.hours_played(player uuid) returns numeric language sql stable set search_path = '' as $$
  select coalesce(sum(d.seconds),0)/3600.0 from campus_play.days d where d.owner=player $$;

-- Whoever joined before Tiers keeps the old rule for Tier 2: three days, whatever their hours.
create or replace function campus_bank.tier_of(player uuid) returns int language sql stable set search_path = '' as $$
  select coalesce(max(t.tier),1) from auth.users u cross join campus_bank.tiers() t
    where u.id=player and u.created_at <= now()-make_interval(days => t.days)
      and (campus_bank.hours_played(player) >= t.hours or (t.tier=2 and u.created_at < timestamptz '2026-12-30 00:00+01')) $$;

create or replace function campus_bank.moved(player uuid, sending boolean) returns bigint language sql stable set search_path = '' as $$
  select coalesce(sum(g.amount),0)::bigint from campus_gifts.gifts g
    where g.sender is not null and g.given_at > now()-interval '24 hours' and case when sending then g.sender=player else g.owner=player end $$;
revoke all on function campus_bank.tiers(), campus_bank.hours_played(uuid), campus_bank.tier_of(uuid), campus_bank.moved(uuid,boolean) from public, anon, authenticated;

-- What a player sees: their own Tier, what is left today and how far the next one is.
create or replace function public.campus_tier_v1() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare actor uuid := auth.uid(); joined timestamptz; mine int; t record;
begin
  select u.created_at into joined from auth.users u where u.id=actor and u.email_confirmed_at is not null
    and u.deleted_at is null and (u.banned_until is null or u.banned_until < now());
  if joined is null then raise exception 'verified_account_required'; end if;
  mine := campus_bank.tier_of(actor);
  select * into t from campus_bank.tiers() x where x.tier=mine;
  return jsonb_build_object('tier',mine,'send',t.send,'receive',t.receive,'sent',campus_bank.moved(actor,true),'received',campus_bank.moved(actor,false),
    'days',floor(extract(epoch from now()-joined)/86400),'hours',round(campus_bank.hours_played(actor),1));
end $$;
revoke all on function public.campus_tier_v1() from public, anon;
grant execute on function public.campus_tier_v1() to authenticated;

create or replace function public.campus_send_v1(username text, amount bigint, ticket uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid(); dest uuid; target text := lower(btrim(username,' @')); past campus_gifts.gifts%rowtype; may_send bigint; may_get bigint;
begin
  if not exists(select 1 from auth.users u where u.id=actor and u.email_confirmed_at is not null
    and u.deleted_at is null and (u.banned_until is null or u.banned_until < now())) then raise exception 'verified_account_required'; end if;
  if amount is null or amount not between 100 and (select max(x.send) from campus_bank.tiers() x) or ticket is null then raise exception 'invalid_transfer'; end if;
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
    -- Several people paying one player at the same moment take turns too, so nobody receives past their limit.
    perform pg_advisory_xact_lock(hashtextextended('receive:'||dest::text,0));
    select x.send into may_send from campus_bank.tiers() x where x.tier=campus_bank.tier_of(actor);
    select x.receive into may_get from campus_bank.tiers() x where x.tier=campus_bank.tier_of(dest);
    if campus_bank.moved(actor,true)+amount > may_send then raise exception 'daily_limit'; end if;
    if campus_bank.moved(dest,false)+amount > may_get then raise exception 'they_are_full'; end if;
    if not campus_bank.take(actor,amount) then raise exception 'not_enough'; end if;
    insert into campus_gifts.gifts(owner,amount,sender,ticket) values(dest,campus_send_v1.amount,actor,campus_send_v1.ticket);
  end if;
  return jsonb_build_object('sent',true);
end $$;
revoke all on function public.campus_send_v1(text,bigint,uuid) from public, anon;
grant execute on function public.campus_send_v1(text,bigint,uuid) to authenticated;
commit;
