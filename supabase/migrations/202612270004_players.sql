-- Players sending each other spending cash, and reporting someone. Needs the gifts migration first.
-- Cash lives in each player's own save, so what one account can send in a day is kept small.
begin;
alter table campus_gifts.gifts add column sender uuid references auth.users(id) on delete set null, add column ticket uuid;
create unique index on campus_gifts.gifts(sender,ticket);

create or replace function public.campus_gifts_v1(operation text, student_id text default null, gift_id uuid default null)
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
  return coalesce((select jsonb_agg(jsonb_build_object('id',g.id,'amount',g.amount,'note',g.note,'collected',g.collected_at is not null,
      'from',(select a.handle from campus_wallet.accounts a where a.owner=g.sender),'player',g.ticket is not null) order by g.given_at)
    from (select * from campus_gifts.gifts x where x.owner=actor and (x.collected_at is null or x.student=student_id)
      order by (x.collected_at is null) desc, x.given_at desc limit 50) g),'[]'::jsonb);
end $$;

create function public.campus_send_v1(username text, amount bigint, ticket uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid(); dest uuid; target text := lower(btrim(username,' @')); past campus_gifts.gifts%rowtype; today bigint;
begin
  if actor is null or not exists (
    select 1 from auth.users where id=actor and email_confirmed_at is not null
      and deleted_at is null and (banned_until is null or banned_until < now())
  ) then raise exception 'verified_account_required'; end if;
  if amount is null or amount not between 100 and 50000 or ticket is null then raise exception 'invalid_transfer'; end if;
  -- One send at a time for each sender, so the daily limit cannot be raced.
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
    if today+amount > 100000 then raise exception 'daily_limit'; end if;
    insert into campus_gifts.gifts(owner,amount,sender,ticket) values(dest,campus_send_v1.amount,actor,campus_send_v1.ticket);
  end if;
  return jsonb_build_object('sent',true);
end $$;

create schema campus_reports;
revoke all on schema campus_reports from public, anon, authenticated;
create table campus_reports.reports (
  id bigint generated always as identity primary key,
  reporter uuid references auth.users(id) on delete set null,
  reported uuid references auth.users(id) on delete cascade,
  reason text not null check(reason in ('harassment','sexual','scam','other')),
  messages text not null default '' check(char_length(messages) <= 6000), -- the reporter's copy of the chat
  made_at timestamptz not null default clock_timestamp()
);
alter table campus_reports.reports enable row level security;
revoke all on all tables in schema campus_reports from public, anon, authenticated;
-- For the SQL editor: select * from campus_reports.latest;
create view campus_reports.latest as select r.made_at, b.handle as reported, r.reason, a.handle as reporter, r.messages,
    count(*) over (partition by r.reported) as reports_about_them
  from campus_reports.reports r left join campus_wallet.accounts a on a.owner=r.reporter left join campus_wallet.accounts b on b.owner=r.reported order by r.made_at desc;
revoke all on campus_reports.latest from public, anon, authenticated;

create function public.campus_report_v1(username text, reason text, messages text default '')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid(); dest uuid;
begin
  if actor is null or not exists (
    select 1 from auth.users where id=actor and email_confirmed_at is not null
      and deleted_at is null and (banned_until is null or banned_until < now())
  ) then raise exception 'verified_account_required'; end if;
  select a.owner into dest from campus_wallet.accounts a where a.handle=lower(btrim(username,' @'));
  if dest is null then raise exception 'unknown_player'; end if;
  if dest=actor then raise exception 'same_player'; end if;
  if reason is null or reason not in ('harassment','sexual','scam','other') then raise exception 'invalid_operation'; end if;
  if (select count(*) from campus_reports.reports r where r.reporter=actor and r.made_at > now()-interval '24 hours') >= 10 then raise exception 'daily_limit'; end if;
  insert into campus_reports.reports(reporter,reported,reason,messages) values(actor,dest,campus_report_v1.reason,left(coalesce(campus_report_v1.messages,''),6000));
  return jsonb_build_object('reported',true);
end $$;
revoke all on function public.campus_send_v1(text,bigint,uuid), public.campus_report_v1(text,text,text) from public, anon;
grant execute on function public.campus_send_v1(text,bigint,uuid), public.campus_report_v1(text,text,text) to authenticated;
commit;
