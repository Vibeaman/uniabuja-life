-- Virtual currency only. No client-provided balance or sender.
begin;
create schema campus_wallet;
revoke all on schema campus_wallet from public, anon, authenticated;
create table campus_wallet.accounts (
  owner uuid primary key references auth.users(id) on delete restrict,
  handle text unique not null check(handle ~ '^[a-z][a-z0-9_]{2,19}$'),
  balance bigint not null default 5000 check(balance between 0 and 9007199254740991)
);
create table campus_wallet.transfers (
  sender uuid not null references campus_wallet.accounts(owner),
  recipient uuid not null references campus_wallet.accounts(owner),
  request_id uuid not null,
  amount integer not null check(amount between 1 and 1000000),
  sent_at timestamptz not null default clock_timestamp(),
  primary key(sender, request_id),
  check(sender <> recipient)
);
create index on campus_wallet.transfers(sender, sent_at desc);
create index on campus_wallet.transfers(recipient, sent_at desc);
alter table campus_wallet.accounts enable row level security;
alter table campus_wallet.transfers enable row level security;
revoke all on all tables in schema campus_wallet from public, anon, authenticated;

create function public.campus_wallet_v1(
  operation text, username text default null, quantity numeric default null, ticket uuid default null
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  dest uuid;
  target text := lower(btrim(username));
  me campus_wallet.accounts%rowtype;
  previous campus_wallet.transfers%rowtype;
  history jsonb;
begin
  if actor is null or not exists (
    select 1 from auth.users where id=actor and email_confirmed_at is not null
      and deleted_at is null and (banned_until is null or banned_until < now())
  ) then raise exception 'verified_account_required'; end if;
  if operation in ('register','lookup','send') and
    (target is null or target !~ '^[a-z][a-z0-9_]{2,19}$') then raise exception 'invalid_username'; end if;
  if operation = 'register' then
    insert into campus_wallet.accounts(owner,handle) values(actor,target) on conflict do nothing;
    if not exists(select 1 from campus_wallet.accounts where owner=actor and handle=target)
      then raise exception 'username_unavailable'; end if;
  elsif operation in ('lookup','send') then
    select owner into dest from campus_wallet.accounts where handle=target;
    if dest is null then raise exception 'unknown_player'; end if;
    if dest=actor then raise exception 'same_player'; end if;
    if operation='lookup' then
      if not exists(select 1 from campus_wallet.accounts where owner=actor) then raise exception 'register_first'; end if;
      return jsonb_build_object('username',target);
    end if;
    if quantity is null or quantity <> trunc(quantity) or quantity not between 1 and 1000000
      or ticket is null then raise exception 'invalid_transfer'; end if;
    -- Consistent lock order prevents opposing transfers from deadlocking.
    perform 1 from campus_wallet.accounts where owner in (actor,dest) order by owner for update;
    select * into previous from campus_wallet.transfers where sender=actor and request_id=ticket;
    if found then
      if previous.recipient <> dest or previous.amount <> quantity then raise exception 'ticket_mismatch'; end if;
    else
      update campus_wallet.accounts set balance=balance-quantity::integer
        where owner=actor and balance>=quantity;
      if not found then raise exception 'insufficient_balance'; end if;
      update campus_wallet.accounts set balance=balance+quantity::integer where owner=dest;
      insert into campus_wallet.transfers(sender,recipient,request_id,amount)
        values(actor,dest,ticket,quantity::integer);
    end if;
  elsif operation is distinct from 'view' then raise exception 'invalid_operation';
  end if;
  select * into me from campus_wallet.accounts where owner=actor;
  if not found then return jsonb_build_object('username',null); end if;
  select coalesce(jsonb_agg(h order by h.sent_at desc),'[]'::jsonb) into history from (
    select t.sent_at, a.handle as username, case when t.sender=actor then -t.amount else t.amount end as amount,
      t.request_id as ticket
    from campus_wallet.transfers t join campus_wallet.accounts a
      on a.owner=case when t.sender=actor then t.recipient else t.sender end
    where actor in (t.sender,t.recipient) order by t.sent_at desc limit 20
  ) h;
  return jsonb_build_object('username',me.handle,'balance',me.balance,'history',history);
end $$;
revoke all on function public.campus_wallet_v1(text,text,numeric,uuid) from public, anon;
grant execute on function public.campus_wallet_v1(text,text,numeric,uuid) to authenticated;
commit;
