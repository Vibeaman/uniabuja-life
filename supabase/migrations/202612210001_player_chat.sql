begin;

create schema if not exists uniabuja_chat;
revoke all on schema uniabuja_chat from public, anon, authenticated;
grant usage on schema uniabuja_chat to service_role;

create table uniabuja_chat.rooms (
  room_key text primary key,
  expires_at timestamptz not null default (now() + interval '24 hours'),
  messages jsonb not null default '[]'::jsonb
);
create index on uniabuja_chat.rooms (expires_at);
create table uniabuja_chat.members (
  room_key text references uniabuja_chat.rooms on delete cascade,
  guest_id text not null,
  seen_at timestamptz not null,
  primary key (room_key, guest_id)
);
create index on uniabuja_chat.members (seen_at);
create table uniabuja_chat.limits (
  bucket text primary key,
  hits integer not null,
  expires_at timestamptz not null
);
create index on uniabuja_chat.limits (expires_at);
alter table uniabuja_chat.rooms enable row level security;
alter table uniabuja_chat.members enable row level security;
alter table uniabuja_chat.limits enable row level security;
revoke all on all tables in schema uniabuja_chat from public, anon, authenticated;
grant select, insert, update, delete on all tables in schema uniabuja_chat to service_role;

create function public.ua_chat_limit(p_bucket text) returns integer
language sql security invoker set search_path = '' as $$
  insert into uniabuja_chat.limits as l (bucket, hits, expires_at)
  values (p_bucket, 1, now() + interval '1 minute')
  on conflict (bucket) do update set
    hits = case when l.expires_at <= now() then 1 else l.hits + 1 end,
    expires_at = case when l.expires_at <= now() then excluded.expires_at else l.expires_at end
  returning hits;
$$;

create function public.ua_chat_visit(p_room text, p_create boolean, p_guest text, p_message jsonb)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  history jsonb;
  active_count integer;
begin
  if p_create then
    insert into uniabuja_chat.rooms (room_key) values (p_room);
  end if;
  -- Serialize updates within a room to prevent lost messages on simultaneous sends.
  select messages into history from uniabuja_chat.rooms
    where room_key = p_room and expires_at > now() for update;
  if not found then return null; end if;
  if p_message is not null then
    if jsonb_typeof(p_message) <> 'object' or p_message->>'from' is distinct from p_guest
       or coalesce(length(btrim(p_message->>'text')), 0) not between 1 and 280 then
      raise exception 'Invalid message';
    end if;
    if jsonb_array_length(history) >= 50 then history := history - 0; end if;
    history := history || jsonb_build_array(p_message);
    update uniabuja_chat.rooms set messages = history where room_key = p_room;
  end if;
  insert into uniabuja_chat.members (room_key, guest_id, seen_at) values (p_room, p_guest, now())
    on conflict (room_key, guest_id) do update set seen_at = excluded.seen_at;
  select count(*) into active_count from uniabuja_chat.members
    where room_key = p_room and seen_at > now() - interval '20 seconds';
  return jsonb_build_object('messages', history, 'online', active_count);
end;
$$;

revoke execute on function public.ua_chat_limit(text), public.ua_chat_visit(text,boolean,text,jsonb)
  from public, anon, authenticated;
grant execute on function public.ua_chat_limit(text), public.ua_chat_visit(text,boolean,text,jsonb)
  to service_role;

-- Expiry is enforced on every visit, even between cleanup runs.
create extension if not exists pg_cron;
select cron.schedule('uniabuja-chat-cleanup', '*/5 * * * *', $job$
  delete from uniabuja_chat.rooms where expires_at <= now();
  delete from uniabuja_chat.members where seen_at <= now() - interval '20 seconds';
  delete from uniabuja_chat.limits where expires_at <= now();
$job$);
notify pgrst, 'reload schema';
commit;
