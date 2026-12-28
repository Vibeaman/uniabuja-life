-- Real group chat and a real Campus Gist: rooms, posts, comments, likes, reports, limits, and tools for the owner.
-- Needs the players, messages, admin and away migrations first. Safe to run more than once.
-- For the SQL editor:
--   select campus_talk.mute('username', 7);     stop someone posting for 7 days (0 lets them post again)
--   insert into campus_talk.words values ('pattern');     another word to star out
begin;
create schema if not exists campus_talk;
revoke all on schema campus_talk from public, anon, authenticated;
create table if not exists campus_talk.posts (
  id bigint generated always as identity primary key,
  owner uuid not null references auth.users(id) on delete cascade,
  room text not null check(room ~ '^(all|gist|d:[A-Z]{2,6})$'),
  parent bigint references campus_talk.posts(id) on delete cascade, -- a comment on a gist
  body text not null check(char_length(body) between 1 and 280),
  ticket uuid not null, posted timestamptz not null default clock_timestamp(),
  hidden text check(hidden in ('reports','owner')), -- taken down by three reports, or by the game's owner
  cleared boolean not null default false, -- the owner looked and put it back, so reports no longer hide it
  unique(owner,ticket)
);
create index if not exists posts_room on campus_talk.posts(room,id desc) where parent is null;
create index if not exists posts_parent on campus_talk.posts(parent,id);
create index if not exists posts_owner on campus_talk.posts(owner,posted);
create index if not exists posts_posted on campus_talk.posts(posted);
create table if not exists campus_talk.likes (
  post bigint not null references campus_talk.posts(id) on delete cascade,
  owner uuid not null references auth.users(id) on delete cascade, primary key(post,owner)
);
create table if not exists campus_talk.flags (
  post bigint not null references campus_talk.posts(id) on delete cascade,
  owner uuid not null references auth.users(id) on delete cascade, primary key(post,owner)
);
create table if not exists campus_talk.mutes (owner uuid primary key references auth.users(id) on delete cascade, until timestamptz not null);
create table if not exists campus_talk.words (pattern text primary key);
alter table campus_talk.posts enable row level security;
alter table campus_talk.likes enable row level security;
alter table campus_talk.flags enable row level security;
alter table campus_talk.mutes enable row level security;
alter table campus_talk.words enable row level security;
revoke all on all tables in schema campus_talk from public, anon, authenticated;
insert into campus_talk.words values ('f+u+c+k+\w*'),('m(other)?fuck\w*'),('s+h+i+t+(ty|s|e)?'),('bullshit'),('b+i+t+c+h+(es|y|ing)?'),('n+i+g+[aeu]+(r|rs|h|s|z)?'),
  ('c+u+n+t+s?'),('puss(y|ies)'),('dicks?'),('whores?'),('sluts?'),('ass?holes?'),('wank\w*'),('fagg?(ot)?s?'),('retard(ed|s)?'),('porno?\w*'),('nudes?'),
  ('ashewo\w*'),('ashawo\w*'),('olosho\w*'),('oloshi'),('raped?'),('rapist'),('nyash'),('kys') on conflict do nothing;

create or replace function campus_talk.star(body text) returns text language plpgsql stable set search_path = '' as $$
declare w text;
begin
  for w in select pattern from campus_talk.words loop body := regexp_replace(body,'\m('||w||')\M','***','gi'); end loop;
  return body;
end $$;
-- Phone and account numbers, links and email addresses stay out of public rooms. Returns why, or nothing.
create or replace function campus_talk.private_bits(body text) returns text language sql immutable set search_path = '' as $$
  select case
    when body ~ '(\d[\s().\-_,/*]*){10,}' then 'number'
    when regexp_replace(body,'(https?://)?(www\.)?uniabujalife\.xyz','','gi') ~* '(https?:|www\.|[a-z0-9]@[a-z0-9]|\m(wa|t|bit)\.(me|ly)\M|[a-z0-9]\.(com|ng|net|org|ly|xyz|link|info|site|online)\M)' then 'link'
  end $$;
create or replace function campus_talk.mute(username text, days int default 7) returns text language plpgsql set search_path = '' as $$
declare dest uuid;
begin
  select a.owner into dest from campus_wallet.accounts a where a.handle=lower(btrim(username,' @'));
  if dest is null then raise exception 'unknown_player'; end if;
  if coalesce(days,0) <= 0 then delete from campus_talk.mutes m where m.owner=dest; return 'They can post again'; end if;
  insert into campus_talk.mutes(owner,until) values(dest,now()+least(days,3650)*interval '1 day') on conflict (owner) do update set until=excluded.until;
  return 'They cannot post for '||days||' days';
end $$;

-- What one player may see: nothing hidden, and nobody on either side of a block. Their own hidden posts stay hidden too.
create or replace function campus_talk.seen_by(actor uuid) returns table(id bigint, owner uuid, handle text, room text, parent bigint, body text, posted timestamptz)
language sql stable as $$ -- no search_path here, so the planner can fold it into each query; every name is spelled in full
  select p.id,p.owner,a.handle,p.room,p.parent,p.body,p.posted from campus_talk.posts p
    join campus_wallet.accounts a on a.owner=p.owner
    left join campus_mail.settings s on s.owner=p.owner left join campus_mail.settings mine on mine.owner=actor
  where p.hidden is null
    and not coalesce(a.handle=any(mine.blocked),false)
    and not coalesce((select me.handle from campus_wallet.accounts me where me.owner=actor)=any(s.blocked),false) $$;

create or replace function public.campus_talk_v1(operation text, params jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare
  actor uuid := auth.uid(); me text; room_ text := params->>'room'; since bigint; post_ bigint; on_ bigint; why_ text; spoken text; key uuid; sent campus_talk.posts%rowtype; target record; rest timestamptz; dept text;
begin
  select a.handle into me from campus_wallet.accounts a join auth.users u on u.id=a.owner
    where a.owner=actor and u.email_confirmed_at is not null and u.deleted_at is null and (u.banned_until is null or u.banned_until < now());
  if me is null then raise exception 'verified_account_required'; end if;
  if params is null or jsonb_typeof(params)<>'object' or octet_length(params::text) > 4000 then raise exception 'invalid_operation'; end if;
  begin since := coalesce((params->>'after')::bigint,0); post_ := (params->>'post')::bigint; on_ := (params->>'on')::bigint; key := (params->>'ticket')::uuid;
  exception when others then raise exception 'invalid_operation'; end;
  if room_ is not null and room_ !~ '^(all|gist|d:[A-Z]{2,6})$' then raise exception 'invalid_operation'; end if;

  if operation='room' then
    if room_ is null or room_='gist' then raise exception 'invalid_operation'; end if;
    -- "ids" is every line still standing, so a deleted one disappears for everybody. "lines" is only what is new.
    return (with q as (select * from campus_talk.seen_by(actor) v where v.room=room_ and v.posted > now()-interval '30 days' order by v.id desc limit 60)
      select jsonb_build_object('ids',coalesce(jsonb_agg(q.id order by q.id),'[]'),
        'lines',coalesce(jsonb_agg(jsonb_build_object('id',q.id,'who',q.handle,'text',q.body,'at',floor(extract(epoch from q.posted)*1000),'mine',q.owner=actor) order by q.id) filter (where q.id>since),'[]')) from q);
  end if;

  if operation in ('gist','thread') then
    if operation='thread' and post_ is null then raise exception 'invalid_operation'; end if;
    return jsonb_build_object('posts',(with q as (select * from campus_talk.seen_by(actor) v where v.room='gist' and v.parent is null and (operation='gist' or v.id=post_) order by v.id desc limit 50),
        c as (select v.parent,count(*) as n from campus_talk.seen_by(actor) v where v.parent in (select q.id from q) group by v.parent)
      select coalesce(jsonb_agg(jsonb_build_object('id',q.id,'who',q.handle,'text',q.body,'at',floor(extract(epoch from q.posted)*1000),'mine',q.owner=actor,
        'likes',(select count(*) from campus_talk.likes l where l.post=q.id),'liked',exists(select from campus_talk.likes l where l.post=q.id and l.owner=actor),
        'comments',coalesce((select c.n from c where c.parent=q.id),0)) order by q.id desc),'[]') from q),
      'comments',case when operation='thread' then (with q as (select * from campus_talk.seen_by(actor) v where v.parent=post_ and exists(select from campus_talk.seen_by(actor) up where up.id=post_) order by v.id desc limit 100)
        select coalesce(jsonb_agg(jsonb_build_object('id',q.id,'who',q.handle,'text',q.body,'at',floor(extract(epoch from q.posted)*1000),'mine',q.owner=actor) order by q.id),'[]') from q) end);
  end if;

  -- What is new since this player last looked: two rooms, and comments on their own gists.
  if operation='news' then
    dept := case when params->>'dept' ~ '^[A-Z]{2,6}$' then 'd:'||(params->>'dept') end;
    return jsonb_build_object('top',(select coalesce(max(p.id),0) from campus_talk.posts p),
      'all',(select count(*) from (select 1 from campus_talk.seen_by(actor) v where v.room='all' and v.owner<>actor and v.id>coalesce((params#>>'{seen,all}')::bigint,v.id) limit 99) x),
      'dept',(select count(*) from (select 1 from campus_talk.seen_by(actor) v where v.room=dept and v.owner<>actor and v.id>coalesce((params#>>'{seen,dept}')::bigint,v.id) limit 99) x),
      'gist',(select jsonb_build_object('n',count(*),'who',(array_agg(x.handle order by x.id desc))[1]) from (select v.id,v.handle from campus_talk.seen_by(actor) v
        join campus_talk.posts up on up.id=v.parent and up.owner=actor and up.hidden is null where v.owner<>actor and v.id>coalesce((params#>>'{seen,gist}')::bigint,v.id) limit 99) x));
  end if;

  if operation='delete' then
    delete from campus_talk.posts p where p.id=post_ and p.owner=actor and p.hidden is null;
    return jsonb_build_object('done',true);
  end if;
  if operation not in ('post','like','unlike','report') then raise exception 'invalid_operation'; end if;

  -- One thing at a time for each player, so limits cannot be raced.
  perform 1 from campus_wallet.accounts a where a.owner=actor for update;
  if operation in ('like','unlike','report') then
    select * into target from campus_talk.seen_by(actor) v where v.id=post_;
    if not found then return jsonb_build_object('why','gone'); end if;
    if operation='like' then
      if target.room<>'gist' or target.parent is not null then raise exception 'invalid_operation'; end if;
      insert into campus_talk.likes(post,owner) values(post_,actor) on conflict do nothing;
    elsif operation='unlike' then delete from campus_talk.likes l where l.post=post_ and l.owner=actor;
    else
      if target.owner=actor then raise exception 'same_player'; end if;
      if params->>'reason' is null or params->>'reason' not in ('harassment','sexual','scam','other') then raise exception 'invalid_operation'; end if;
      if exists(select from campus_talk.flags f where f.post=post_ and f.owner=actor) then return jsonb_build_object('done',true); end if;
      if (select count(*) from campus_reports.reports r where r.reporter=actor and r.made_at > now()-interval '24 hours') >= 10 then return jsonb_build_object('why','many_reports'); end if;
      insert into campus_talk.flags(post,owner) values(post_,actor);
      insert into campus_reports.reports(reporter,reported,reason,messages) values(actor,target.owner,params->>'reason',
        (case when target.room='all' then 'All campus chat' when target.room='gist' then 'Campus Gist' else substr(target.room,3)||' class chat' end)||E'\n@'||target.handle||': '||target.body);
      -- Three different players reporting it takes it down until the owner has looked.
      update campus_talk.posts p set hidden='reports' where p.id=post_ and p.hidden is null and not p.cleared and (select count(*) from campus_talk.flags f where f.post=post_) >= 3;
    end if;
    return jsonb_build_object('done',true);
  end if;

  if key is null or room_ is null or (on_ is not null and room_<>'gist') then raise exception 'invalid_operation'; end if;
  spoken := btrim(regexp_replace(normalize(coalesce(params->>'text',''),NFKC),U&'[[:cntrl:]\200B\200E\200F\202A-\202E\2060-\2069]+',' ','g'));
  spoken := regexp_replace(spoken,'(.)\1{11,}','\1\1\1\1\1\1','g');
  if char_length(spoken) not between 1 and (case when room_='gist' and on_ is null then 280 else 200 end) then raise exception 'invalid_message'; end if;
  -- The same ticket is the same message, so a lost reply can be tried again without posting twice.
  select * into sent from campus_talk.posts p where p.owner=actor and p.ticket=key;
  if found then return jsonb_build_object('id',sent.id); end if;
  select m.until into rest from campus_talk.mutes m where m.owner=actor and m.until > now();
  if found then return jsonb_build_object('why','muted','until',floor(extract(epoch from rest)*1000)); end if;
  why_ := campus_talk.private_bits(spoken);
  if why_ is not null then return jsonb_build_object('why',why_); end if;
  if on_ is not null and not exists(select from campus_talk.seen_by(actor) v where v.id=on_ and v.room='gist' and v.parent is null) then return jsonb_build_object('why','gone'); end if;
  spoken := campus_talk.star(spoken);
  if exists(select from campus_talk.posts p where p.owner=actor and p.room=room_ and p.parent is not distinct from on_ and lower(p.body)=lower(spoken) and p.posted > now()-interval '5 minutes' and char_length(spoken) > 6)
    then return jsonb_build_object('why','again'); end if;
  if room_='gist' and on_ is null then
    if exists(select from campus_talk.posts p where p.owner=actor and p.room='gist' and p.parent is null and p.posted > now()-interval '30 seconds') then return jsonb_build_object('why','slow'); end if;
    if (select count(*) from campus_talk.posts p where p.owner=actor and p.room='gist' and p.parent is null and p.posted > now()-interval '24 hours') >= 20 then return jsonb_build_object('why','today'); end if;
  elsif (select count(*) from campus_talk.posts p where p.owner=actor and p.posted > now()-interval '20 seconds') >= 5
    or (select count(*) from campus_talk.posts p where p.owner=actor and p.posted > now()-interval '10 minutes') >= 60 then return jsonb_build_object('why','slow'); end if;
  insert into campus_talk.posts(owner,room,parent,body,ticket) values(actor,room_,on_,spoken,key) returning * into sent;
  delete from campus_talk.posts p where p.id in (select o.id from campus_talk.posts o where o.posted < now()-case when o.room='gist' then interval '90 days' else interval '30 days' end limit 50);
  return jsonb_build_object('id',sent.id);
end $$;
revoke all on function public.campus_talk_v1(text,jsonb) from public, anon;
grant execute on function public.campus_talk_v1(text,jsonb) to authenticated;

-- The owner's page: read every room, take a post down, put it back, stop someone posting. Guarded by the same pass.
create or replace function public.campus_admin_talk_v1(pass text, operation text default 'list', post bigint default null, username text default null, days int default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare author text;
begin
  if not exists(select from campus_admin.passes p where p.pass=campus_admin.hash(campus_admin_talk_v1.pass) and p.until > now()) then raise exception 'not_admin'; end if;
  if operation in ('hide','show') then
    update campus_talk.posts p set hidden=case when operation='hide' then 'owner' end, cleared=operation='show' where p.id=campus_admin_talk_v1.post
      returning (select a.handle from campus_wallet.accounts a where a.owner=p.owner) into author;
    if not found then raise exception 'too_late'; end if;
    insert into campus_admin.log(did,player,note) values(operation||'_post',coalesce(author,''),campus_admin_talk_v1.post::text);
  elsif operation='mute' then
    perform campus_talk.mute(username,days);
    insert into campus_admin.log(did,player,amount) values('mute',lower(btrim(username,' @')),days);
  elsif operation is distinct from 'list' then raise exception 'invalid_operation'; end if;
  return jsonb_build_object(
    'posts',(select coalesce(jsonb_agg(jsonb_build_object('id',q.id,'who',q.handle,'room',q.room,'on',q.parent,'text',q.body,'at',q.posted,'hidden',q.hidden,'flags',q.flags) order by (q.flags>0 and q.hidden is distinct from 'owner' and not q.cleared) desc, q.id desc),'[]')
      from (select p.*,a.handle,(select count(*) from campus_talk.flags f where f.post=p.id) as flags from campus_talk.posts p join campus_wallet.accounts a on a.owner=p.owner
        order by (p.hidden='reports') desc nulls last, p.id desc limit 150) q),
    'muted',(select coalesce(jsonb_object_agg(a.handle,m.until),'{}') from campus_talk.mutes m join campus_wallet.accounts a on a.owner=m.owner where m.until > now()));
end $$;
revoke all on function public.campus_admin_talk_v1(text,text,bigint,text,int) from public;
grant execute on function public.campus_admin_talk_v1(text,text,bigint,text,int) to anon, authenticated;

-- "Online now" lets go of someone the moment their game says they have left.
create or replace function campus_admin.stats() returns jsonb language sql stable set search_path = '' as $$
  with today as (select (now() at time zone 'Africa/Lagos')::date as d),
  time as (
    select x.owner, sum(x.seconds)::bigint as total,
      coalesce(sum(x.seconds) filter (where x.day=t.d),0)::bigint as today,
      coalesce(sum(x.seconds) filter (where x.day>t.d-7),0)::bigint as week
    from campus_play.days x cross join today t group by x.owner
  ),
  people as (
    select a.handle, u.created_at as joined, n.seen_at, n.about, coalesce(n.seen_at > now()-interval '150 seconds' and not (c.here is false and c.seen_at >= n.seen_at),false) as online,
      s.label, s.saved_at, p.worth, p.shown, p.allowed, coalesce(t.today,0) as today, coalesce(t.week,0) as week, coalesce(t.total,0) as total,
      campus_rich.gifts(a.owner) as gifted, (select count(*) from campus_reports.reports r where r.reported=a.owner) as reports
    from campus_wallet.accounts a join auth.users u on u.id=a.owner
      left join campus_play.now n on n.owner=a.owner left join campus_play.cards c on c.owner=a.owner left join campus_save.students s on s.owner=a.owner
      left join campus_rich.players p on p.owner=a.owner left join time t on t.owner=a.owner
  )
  select jsonb_build_object(
    'at', now(),
    'counts', (select jsonb_build_object(
      'players',count(*), 'online',count(*) filter (where online), 'saved',count(*) filter (where label is not null),
      'new_today',count(*) filter (where (joined at time zone 'Africa/Lagos')::date=(select d from today)),
      'new_week',count(*) filter (where joined > now()-interval '7 days'),
      'played_today',count(*) filter (where (seen_at at time zone 'Africa/Lagos')::date=(select d from today)),
      'worth',coalesce(sum(worth),0)) from people),
    'days', (select coalesce(jsonb_agg(jsonb_build_object('day',g.day,'players',g.players,'seconds',g.seconds) order by g.day desc),'[]'::jsonb)
      from (select x.day, count(*) as players, sum(x.seconds) as seconds from campus_play.days x cross join today t where x.day>t.d-14 group by x.day) g),
    'players', (select coalesce(jsonb_agg(jsonb_build_object('username',q.handle,'joined',q.joined,'seen',q.seen_at,'online',q.online,'about',coalesce(q.about,'{}'::jsonb),
        'label',q.label,'saved',q.saved_at,'worth',q.worth,'shown',q.shown,'allowed',q.allowed,'today',q.today,'week',q.week,'total',q.total,
        'gifted',q.gifted,'reports',q.reports) order by q.online desc, greatest(q.seen_at,q.saved_at) desc nulls last, q.handle),'[]'::jsonb)
      from (select * from people order by online desc, greatest(seen_at,saved_at) desc nulls last limit 1000) q),
    'gifts', (select coalesce(jsonb_agg(jsonb_build_object('id',g.id,'to',b.handle,'from',f.handle,'player',g.sender is not null or g.ticket is not null,'amount',g.amount,'note',g.note,
        'given',g.given_at,'collected',g.collected_at) order by g.given_at desc),'[]'::jsonb)
      from (select * from campus_gifts.gifts order by given_at desc limit 100) g join campus_wallet.accounts b on b.owner=g.owner left join campus_wallet.accounts f on f.owner=g.sender),
    'reports', (select coalesce(jsonb_agg(jsonb_build_object('at',r.made_at,'about',r.reported,'by',r.reporter,'reason',r.reason,'messages',r.messages) order by r.made_at desc),'[]'::jsonb)
      from (select * from campus_reports.latest limit 50) r)
  ) $$;
revoke all on all functions in schema campus_admin, campus_talk from public, anon, authenticated;
commit;
