-- Groups that players make themselves, and finding players by username. Needs the talk migration first.
-- Safe to run more than once.
begin;
create table if not exists campus_talk.crews (
  id bigint generated always as identity primary key, name text not null check(char_length(name) between 2 and 30),
  owner uuid not null references auth.users(id) on delete cascade, made timestamptz not null default clock_timestamp()
);
create table if not exists campus_talk.members (
  crew bigint not null references campus_talk.crews(id) on delete cascade, owner uuid not null references auth.users(id) on delete cascade,
  asked_by uuid not null references auth.users(id) on delete cascade, joined boolean not null default false, -- false: asked, not answered
  since timestamptz not null default clock_timestamp(), primary key(crew,owner)
);
create index if not exists members_owner on campus_talk.members(owner);
create table if not exists campus_talk.asked (
  owner uuid not null references auth.users(id) on delete cascade, crew bigint not null references campus_talk.crews(id) on delete cascade,
  pal uuid not null references auth.users(id) on delete cascade, at timestamptz not null default clock_timestamp()
);
create index if not exists asked_owner on campus_talk.asked(owner,at);
create index if not exists asked_crew on campus_talk.asked(crew,pal);
alter table campus_talk.crews enable row level security;
alter table campus_talk.members enable row level security;
alter table campus_talk.asked enable row level security;
revoke all on all tables in schema campus_talk from public, anon, authenticated;
alter table campus_talk.posts drop constraint if exists posts_room_check;
alter table campus_talk.posts add constraint posts_room_check check(room ~ '^(all|gist|d:[A-Z]{2,6}|g:[0-9]{1,15})$');

-- Neither has blocked the other, and the other is not hiding from strangers.
create or replace function campus_talk.may_meet(me uuid, them uuid) returns boolean language sql stable as $$
  select not exists(select from campus_mail.settings s join campus_wallet.accounts a on a.owner=me where s.owner=them and (s.hidden or a.handle=any(s.blocked)))
    and not exists(select from campus_mail.settings s join campus_wallet.accounts a on a.owner=them where s.owner=me and a.handle=any(s.blocked)) $$;
create or replace function campus_talk.seen_by(actor uuid) returns table(id bigint, owner uuid, handle text, room text, parent bigint, body text, posted timestamptz)
language sql stable as $$ -- no search_path here, so the planner can fold it into each query; every name is spelled in full
  select p.id,p.owner,a.handle,p.room,p.parent,p.body,p.posted from campus_talk.posts p
    join campus_wallet.accounts a on a.owner=p.owner
    left join campus_mail.settings s on s.owner=p.owner left join campus_mail.settings mine on mine.owner=actor
  where p.hidden is null
    -- A group's messages are only for the people in it.
    and (p.room !~ '^g:' or exists(select from campus_talk.members g where g.owner=actor and g.joined and 'g:'||g.crew=p.room))
    and not coalesce(a.handle=any(mine.blocked),false)
    and not coalesce((select me.handle from campus_wallet.accounts me where me.owner=actor)=any(s.blocked),false) $$;
create or replace function public.campus_talk_v1(operation text, params jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare
  actor uuid := auth.uid(); me text; room_ text := params->>'room'; since bigint; post_ bigint; on_ bigint; why_ text; spoken text; key uuid; sent campus_talk.posts%rowtype; target record; rest timestamptz; dept text; crew_ bigint; friend uuid; pal_name text := lower(btrim(params->>'username',' @'));
begin
  select a.handle into me from campus_wallet.accounts a join auth.users u on u.id=a.owner
    where a.owner=actor and u.email_confirmed_at is not null and u.deleted_at is null and (u.banned_until is null or u.banned_until < now());
  if me is null then raise exception 'verified_account_required'; end if;
  if params is null or jsonb_typeof(params)<>'object' or octet_length(params::text) > 4000 then raise exception 'invalid_operation'; end if;
  begin since := coalesce((params->>'after')::bigint,0); post_ := (params->>'post')::bigint; on_ := (params->>'on')::bigint; key := (params->>'ticket')::uuid; crew_ := (params->>'group')::bigint;
  exception when others then raise exception 'invalid_operation'; end;
  if room_ is not null and room_ !~ '^(all|gist|d:[A-Z]{2,6}|g:[0-9]{1,15})$' then raise exception 'invalid_operation'; end if;

  if room_ like 'g:%' and not exists(select from campus_talk.members g where g.owner=actor and g.joined and 'g:'||g.crew=room_) then return jsonb_build_object('why','not_in'); end if;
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
      'last',(select coalesce(jsonb_object_agg(k.part,(select jsonb_build_object('who',v.handle,'text',left(v.body,80),'at',floor(extract(epoch from v.posted)*1000)) from campus_talk.seen_by(actor) v where v.room=k.room order by v.id desc limit 1)),'{}')
        from (values('all','all'),('dept',dept)) k(part,room)),
      'groups',(select coalesce(jsonb_agg(x.card order by x.at desc nulls last,x.id desc),'[]') from (select c.id,l.at,jsonb_build_object('id',c.id,'name',c.name,'mine',c.owner=actor,'size',(select count(*) from campus_talk.members m where m.crew=c.id and m.joined),
          'last',l.card,'n',(select count(*) from (select 1 from campus_talk.seen_by(actor) v where v.room='g:'||c.id and v.owner<>actor and v.id>coalesce((params#>>array['seen','g:'||c.id])::bigint,0) limit 99) z)) as card
        from campus_talk.members g join campus_talk.crews c on c.id=g.crew
          left join lateral (select v.posted as at,jsonb_build_object('who',v.handle,'text',left(v.body,80),'at',floor(extract(epoch from v.posted)*1000)) as card from campus_talk.seen_by(actor) v where v.room='g:'||c.id order by v.id desc limit 1) l on true
        where g.owner=actor and g.joined) x),
      'asks',(select coalesce(jsonb_agg(jsonb_build_object('id',c.id,'name',c.name,'who',a.handle) order by g.since desc),'[]') from campus_talk.members g join campus_talk.crews c on c.id=g.crew join campus_wallet.accounts a on a.owner=g.asked_by
        where g.owner=actor and not g.joined and campus_talk.may_meet(actor,g.asked_by)),
      'all',(select count(*) from (select 1 from campus_talk.seen_by(actor) v where v.room='all' and v.owner<>actor and v.id>coalesce((params#>>'{seen,all}')::bigint,v.id) limit 99) x),
      'dept',(select count(*) from (select 1 from campus_talk.seen_by(actor) v where v.room=dept and v.owner<>actor and v.id>coalesce((params#>>'{seen,dept}')::bigint,v.id) limit 99) x),
      'gist',(select jsonb_build_object('n',count(*),'who',(array_agg(x.handle order by x.id desc))[1]) from (select v.id,v.handle from campus_talk.seen_by(actor) v
        join campus_talk.posts up on up.id=v.parent and up.owner=actor and up.hidden is null where v.owner<>actor and v.id>coalesce((params#>>'{seen,gist}')::bigint,v.id) limit 99) x));
  end if;

  if operation='delete' then
    delete from campus_talk.posts p where p.id=post_ and p.owner=actor and p.hidden is null;
    return jsonb_build_object('done',true);
  end if;
  -- Find players by the start of their username, or any part of it. Hidden and blocked players never show.
  if operation='find' then
    if pal_name is null or pal_name !~ '^[a-z0-9_]{2,20}$' then return jsonb_build_object('found','[]'::jsonb); end if;
    return jsonb_build_object('found',(select coalesce(jsonb_agg(jsonb_build_object('name',q.handle,'on',q.here) order by q.handle<>pal_name,q.start desc,q.here desc,q.handle),'[]') from (
      select a.handle,starts_with(a.handle,pal_name) as start,coalesce(n.seen_at > now()-interval '150 seconds' and not (c.here is false and c.seen_at >= n.seen_at) and not coalesce(c.unseen,false),false) as here
      from campus_wallet.accounts a join auth.users u on u.id=a.owner left join campus_play.now n on n.owner=a.owner left join campus_play.cards c on c.owner=a.owner
      where strpos(a.handle,pal_name)>0 and a.owner<>actor and u.deleted_at is null and (u.banned_until is null or u.banned_until < now()) and campus_talk.may_meet(actor,a.owner)
      order by a.handle<>pal_name,start desc,here desc,a.handle limit 12) q));
  end if;

  -- Groups players make themselves. Nobody is put in one: they are asked, and they choose.
  if operation in ('make','rename','ask','join','refuse','leave','remove','members') then
    perform pg_advisory_xact_lock(hashtextextended('crew:'||coalesce(crew_::text,actor::text),0));
    if operation in ('make','rename') then
      spoken := btrim(regexp_replace(normalize(coalesce(params->>'name',''),NFKC),U&'[[:cntrl:]\200B\200E\200F\202A-\202E\2060-\2069[:space:]]+',' ','g'));
      if char_length(spoken) not between 2 and 30 then return jsonb_build_object('why','bad_name'); end if;
      if campus_talk.private_bits(spoken) is not null or campus_talk.star(spoken)<>spoken then return jsonb_build_object('why','rude_name'); end if;
      if exists(select from campus_talk.mutes m where m.owner=actor and m.until > now()) then return jsonb_build_object('why','muted','until',(select floor(extract(epoch from m.until)*1000) from campus_talk.mutes m where m.owner=actor)); end if;
    end if;
    if operation='make' then
      if (select count(*) from campus_talk.crews c where c.owner=actor)>=5 then return jsonb_build_object('why','many_groups'); end if;
      insert into campus_talk.crews(name,owner) values(spoken,actor) returning id into crew_;
      insert into campus_talk.members(crew,owner,asked_by,joined) values(crew_,actor,actor,true);
      return jsonb_build_object('id',crew_,'name',spoken);
    end if;
    if operation in ('join','refuse') then
      if operation='refuse' then delete from campus_talk.members g where g.crew=crew_ and g.owner=actor and not g.joined; return jsonb_build_object('done',true); end if;
      if (select count(*) from campus_talk.members g where g.owner=actor and g.joined)>=20 then return jsonb_build_object('why','in_many'); end if;
      update campus_talk.members g set joined=true, since=clock_timestamp() where g.crew=crew_ and g.owner=actor and not g.joined and campus_talk.may_meet(actor,g.asked_by);
      if not found then return jsonb_build_object('why','no_group'); end if;
      return jsonb_build_object('id',crew_,'name',(select c.name from campus_talk.crews c where c.id=crew_));
    end if;
    if not exists(select from campus_talk.members g where g.crew=crew_ and g.owner=actor and g.joined) then return jsonb_build_object('why','no_group'); end if;
    if operation='leave' then
      delete from campus_talk.members g where g.crew=crew_ and g.owner=actor;
      -- The longest-standing member takes over. An empty group goes, with everything said in it.
      select g.owner into friend from campus_talk.members g where g.crew=crew_ and g.joined order by g.since limit 1;
      if friend is null then delete from campus_talk.posts p where p.room='g:'||crew_; delete from campus_talk.crews c where c.id=crew_;
      else update campus_talk.crews c set owner=friend where c.id=crew_ and c.owner=actor; end if;
      return jsonb_build_object('done',true);
    end if;
    if operation in ('rename','remove') and not exists(select from campus_talk.crews c where c.id=crew_ and c.owner=actor) then return jsonb_build_object('why','not_yours'); end if;
    if operation='rename' then update campus_talk.crews c set name=spoken where c.id=crew_;
    elsif operation in ('ask','remove') then
      select a.owner into friend from campus_wallet.accounts a where a.handle=pal_name;
      if operation='remove' then if friend<>actor then delete from campus_talk.members g where g.crew=crew_ and g.owner=friend; end if;
      else
        if friend is null or friend=actor or not campus_talk.may_meet(actor,friend) then return jsonb_build_object('why','no_player'); end if;
        if not exists(select from campus_talk.members g where g.crew=crew_ and g.owner=friend) then
          if (select count(*) from campus_talk.members g where g.crew=crew_)>=50 then return jsonb_build_object('why','full'); end if;
          if (select count(*) from campus_talk.asked q where q.owner=actor and q.at > now()-interval '24 hours')>=30 then return jsonb_build_object('why','many_asks'); end if;
          -- A no lasts a week, so nobody is asked again and again.
          if exists(select from campus_talk.asked q where q.crew=crew_ and q.pal=friend and q.at > now()-interval '7 days') then return jsonb_build_object('why','asked'); end if;
          insert into campus_talk.members(crew,owner,asked_by) values(crew_,friend,actor); insert into campus_talk.asked(owner,crew,pal) values(actor,crew_,friend);
        end if;
      end if;
    end if;
    return (select jsonb_build_object('id',c.id,'name',c.name,'mine',c.owner=actor,'members',(select jsonb_agg(jsonb_build_object('name',a.handle,'me',g.owner=actor,'boss',g.owner=c.owner,'joined',g.joined) order by g.owner<>c.owner,g.joined desc,a.handle)
      from campus_talk.members g join campus_wallet.accounts a on a.owner=g.owner where g.crew=c.id)) from campus_talk.crews c where c.id=crew_);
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
        (case when target.room='all' then 'All campus chat' when target.room='gist' then 'Campus Gist' when target.room like 'g:%' then 'Group “'||(select c.name from campus_talk.crews c where 'g:'||c.id=target.room)||'”' else substr(target.room,3)||' class chat' end)||E'\n@'||target.handle||': '||target.body);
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
    'posts',(select coalesce(jsonb_agg(jsonb_build_object('id',q.id,'who',q.handle,'room',q.room,'on',q.parent,'group',(select c.name from campus_talk.crews c where 'g:'||c.id=q.room),'text',q.body,'at',q.posted,'hidden',q.hidden,'flags',q.flags) order by (q.flags>0 and q.hidden is distinct from 'owner' and not q.cleared) desc, q.id desc),'[]')
      from (select p.*,a.handle,(select count(*) from campus_talk.flags f where f.post=p.id) as flags from campus_talk.posts p join campus_wallet.accounts a on a.owner=p.owner
        -- What is said in a private group stays there, unless someone in it reported it.
        where p.room !~ '^g:' or exists(select from campus_talk.flags f where f.post=p.id)
        order by (p.hidden='reports') desc nulls last, p.id desc limit 150) q),
    'muted',(select coalesce(jsonb_object_agg(a.handle,m.until),'{}') from campus_talk.mutes m join campus_wallet.accounts a on a.owner=m.owner where m.until > now()));
end $$;
revoke all on function public.campus_admin_talk_v1(text,text,bigint,text,int) from public;
grant execute on function public.campus_admin_talk_v1(text,text,bigint,text,int) to anon, authenticated;
revoke all on all functions in schema campus_talk from public, anon, authenticated;
commit;
