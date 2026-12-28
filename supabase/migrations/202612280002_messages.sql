-- Run after the wallet migrations. No direct client access to conversations.
begin;
create schema campus_mail;
revoke all on schema campus_mail from public, anon, authenticated;
create table campus_mail.settings (
  owner uuid primary key references auth.users(id) on delete cascade,
  blocked text[] not null default '{}', hidden boolean not null default false
);
create table campus_mail.messages (
  id bigint generated always as identity primary key,
  sender uuid not null references auth.users(id) on delete cascade,
  recipient uuid not null references auth.users(id) on delete cascade,
  ticket uuid not null, body text not null check (char_length(body) between 1 and 200),
  posted timestamptz not null default clock_timestamp(),
  unique(sender,ticket), check (sender<>recipient)
);
create index on campus_mail.messages(recipient,id);
create index on campus_mail.messages(sender,id);
create index on campus_mail.messages(sender,posted);
create index on campus_mail.messages(posted);
alter table campus_mail.settings enable row level security;
alter table campus_mail.messages enable row level security;
revoke all on all tables in schema campus_mail from public, anon, authenticated;

create function public.campus_mail_v1(
  operation text, username text default null, message_text text default null,
  request_id uuid default null, after_id bigint default null,
  blocked_names text[] default null, invisible boolean default null
) returns jsonb language plpgsql security definer set search_path='' as $$
declare
  actor uuid := auth.uid(); dest uuid; me text; target text := lower(btrim(username,' @'));
  prefs campus_mail.settings%rowtype; other campus_mail.settings%rowtype;
  item campus_mail.messages%rowtype; result jsonb;
  msg text := btrim(regexp_replace(message_text,U&'[[:cntrl:]\200E\200F\202A-\202E\2066-\2069]+',' ','g'));
begin
  select a.handle into me from campus_wallet.accounts a join auth.users u on u.id=a.owner
    where a.owner=actor and u.email_confirmed_at is not null and u.deleted_at is null
      and (u.banned_until is null or u.banned_until<now());
  if me is null then raise exception 'verified_account_required'; end if;
  if coalesce(cardinality(blocked_names),0)>200 or exists(
    select 1 from unnest(blocked_names) n where n is null or n !~ '^[a-z][a-z0-9_]{2,19}$'
  ) then raise exception 'bad_block_list'; end if;

  if operation in ('sync','settings') then
    insert into campus_mail.settings(owner,blocked,hidden)
      values(actor,coalesce(blocked_names,'{}'),coalesce(invisible,false)) on conflict do nothing;
    if operation='settings' then
      update campus_mail.settings set blocked=coalesce(blocked_names,blocked), hidden=coalesce(invisible,hidden)
        where owner=actor;
    end if;
    select * into prefs from campus_mail.settings where owner=actor;
    -- On a new device fetch recent history. After that page forward without skipping a burst.
    select coalesce(jsonb_agg(jsonb_build_object('id',q.id::text,'ticket',q.ticket,'who',q.handle,
      'text',q.body,'mine',q.sender=actor,'at',floor(extract(epoch from q.posted)*1000)) order by q.id),'[]')
    into result from (
      select m.*,a.handle from campus_mail.messages m
        join campus_wallet.accounts a on a.owner=case when m.sender=actor then m.recipient else m.sender end
        where (m.recipient=actor or m.sender=actor) and m.id>coalesce(after_id,0)
          and m.posted>now()-interval '30 days'
        order by case when after_id is null then -m.id else m.id end limit 120
    ) q;
    return jsonb_build_object('name',me,'lines',result,'blocked',prefs.blocked,'hidden',prefs.hidden);
  end if;

  if operation is distinct from 'send' or request_id is null or msg is null or char_length(msg) not between 1 and 200
    then raise exception 'invalid_message'; end if;
  select owner into dest from campus_wallet.accounts where handle=target;
  if dest is null or dest=actor then return jsonb_build_object('why','unavailable'); end if;
  -- Lock both participants in a consistent order before allocating an id, including on retry.
  perform 1 from campus_mail.settings where owner in (actor,dest) order by owner for update;
  select * into prefs from campus_mail.settings where owner=actor;
  select * into other from campus_mail.settings where owner=dest;
  if prefs.owner is null or other.owner is null then return jsonb_build_object('why','legacy'); end if;
  if me=any(other.blocked) or target=any(prefs.blocked) or
    (other.hidden and not exists(select 1 from campus_mail.messages where sender=dest and recipient=actor and posted>now()-interval '30 days'))
    then return jsonb_build_object('why','unavailable'); end if;
  select * into item from campus_mail.messages where sender=actor and ticket=request_id;
  if found then
    if item.recipient<>dest or item.body<>msg then raise exception 'ticket_mismatch'; end if;
  else
    if (select count(*) from campus_mail.messages where sender=actor and posted>now()-interval '10 seconds')>=8
      then return jsonb_build_object('why','slow'); end if;
    if not exists(select 1 from campus_mail.messages where sender=actor and recipient=dest and posted>now()-interval '10 minutes')
      and (select count(distinct recipient) from campus_mail.messages where sender=actor and posted>now()-interval '10 minutes')>=10
      then return jsonb_build_object('why','strangers'); end if;
    insert into campus_mail.messages(sender,recipient,ticket,body) values(actor,dest,request_id,msg) returning * into item;
    delete from campus_mail.messages where id in (select id from campus_mail.messages where posted<=now()-interval '30 days' limit 100);
  end if;
  return jsonb_build_object('id',item.id::text,'ticket',item.ticket,'mine',true,'who',target,'text',item.body,
    'at',floor(extract(epoch from item.posted)*1000));
end $$;
revoke all on function public.campus_mail_v1(text,text,text,uuid,bigint,text[],boolean) from public,anon;
grant execute on function public.campus_mail_v1(text,text,text,uuid,bigint,text[],boolean) to authenticated;
commit;
