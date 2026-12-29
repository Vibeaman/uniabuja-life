-- Replying to one message, in private chats, groups, the big rooms and gist comments.
-- Needs the groups migration first. Safe to run more than once. Nothing already written is changed.
begin;
-- The message being answered. Not a foreign key: when that message is deleted, the reply shows that it has gone.
alter table campus_talk.posts add column if not exists answers bigint;
alter table campus_mail.messages add column if not exists answers bigint;

-- What a reply shows of the message it answers: only what this player may still see.
create or replace function campus_talk.quote(actor uuid, post bigint) returns jsonb language sql stable set search_path = '' as $$
  select case when p.answers is not null then coalesce((select jsonb_build_object('id',r.id,'who',r.handle,'text',left(r.body,90),'mine',r.owner=actor)
    from campus_talk.seen_by(actor) r where r.id=p.answers and r.room=p.room), jsonb_build_object('id',p.answers)) end from campus_talk.posts p where p.id=post $$;
create or replace function campus_mail.quote(actor uuid, message bigint) returns jsonb language sql stable set search_path = '' as $$
  select case when message is not null then coalesce((select jsonb_build_object('id',r.id::text,'text',left(r.body,90),'mine',r.sender=actor)
    from campus_mail.messages r where r.id=message and actor in (r.sender,r.recipient)), jsonb_build_object('id',message::text)) end $$;

create or replace function public.campus_talk_v1(operation text, params jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare
  actor uuid := auth.uid(); me text; room_ text := params->>'room'; since bigint; post_ bigint; on_ bigint; why_ text; spoken text; key uuid; sent campus_talk.posts%rowtype; target record; rest timestamptz; dept text; crew_ bigint; friend uuid; answers_ bigint; pal_name text := lower(btrim(params->>'username',' @'));
begin
  select a.handle into me from campus_wallet.accounts a join auth.users u on u.id=a.owner
    where a.owner=actor and u.email_confirmed_at is not null and u.deleted_at is null and (u.banned_until is null or u.banned_until < now());
  if me is null then raise exception 'verified_account_required'; end if;
  if params is null or jsonb_typeof(params)<>'object' or octet_length(params::text) > 4000 then raise exception 'invalid_operation'; end if;
  begin since := coalesce((params->>'after')::bigint,0); post_ := (params->>'post')::bigint; on_ := (params->>'on')::bigint; key := (params->>'ticket')::uuid; crew_ := (params->>'group')::bigint; answers_ := (params->>'reply')::bigint;
  exception when others then raise exception 'invalid_operation'; end;
  if room_ is not null and room_ !~ '^(all|gist|d:[A-Z]{2,6}|g:[0-9]{1,15})$' then raise exception 'invalid_operation'; end if;

  if room_ like 'g:%' and not exists(select from campus_talk.members g where g.owner=actor and g.joined and 'g:'||g.crew=room_) then return jsonb_build_object('why','not_in'); end if;
  if operation='room' then
    if room_ is null or room_='gist' then raise exception 'invalid_operation'; end if;
    -- "ids" is every line still standing, so a deleted one disappears for everybody. "lines" is only what is new.
    return (with q as (select * from campus_talk.seen_by(actor) v where v.room=room_ and v.posted > now()-interval '30 days' order by v.id desc limit 60)
      select jsonb_build_object('ids',coalesce(jsonb_agg(q.id order by q.id),'[]'),
        'lines',coalesce(jsonb_agg(jsonb_build_object('id',q.id,'who',q.handle,'text',q.body,'at',floor(extract(epoch from q.posted)*1000),'mine',q.owner=actor,'re',campus_talk.quote(actor,q.id)) order by q.id) filter (where q.id>since),'[]')) from q);
  end if;

  if operation in ('gist','thread') then
    if operation='thread' and post_ is null then raise exception 'invalid_operation'; end if;
    return jsonb_build_object('posts',(with q as (select * from campus_talk.seen_by(actor) v where v.room='gist' and v.parent is null and (operation='gist' or v.id=post_) order by v.id desc limit 50),
        c as (select v.parent,count(*) as n from campus_talk.seen_by(actor) v where v.parent in (select q.id from q) group by v.parent)
      select coalesce(jsonb_agg(jsonb_build_object('id',q.id,'who',q.handle,'text',q.body,'at',floor(extract(epoch from q.posted)*1000),'mine',q.owner=actor,
        'likes',(select count(*) from campus_talk.likes l where l.post=q.id),'liked',exists(select from campus_talk.likes l where l.post=q.id and l.owner=actor),
        'comments',coalesce((select c.n from c where c.parent=q.id),0)) order by q.id desc),'[]') from q),
      'comments',case when operation='thread' then (with q as (select * from campus_talk.seen_by(actor) v where v.parent=post_ and exists(select from campus_talk.seen_by(actor) up where up.id=post_) order by v.id desc limit 100)
        select coalesce(jsonb_agg(jsonb_build_object('id',q.id,'who',q.handle,'text',q.body,'at',floor(extract(epoch from q.posted)*1000),'mine',q.owner=actor,'re',campus_talk.quote(actor,q.id)) order by q.id),'[]') from q) end);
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
  -- A reply points at a message in the same chat that this player can see. If it has gone, the words are still sent.
  if answers_ is not null and ((room_='gist' and on_ is null) or not exists(select from campus_talk.seen_by(actor) v where v.id=answers_ and v.room=room_ and v.parent is not distinct from on_)) then answers_ := null; end if;
  if exists(select from campus_talk.posts p where p.owner=actor and p.room=room_ and p.parent is not distinct from on_ and p.answers is not distinct from answers_ and lower(p.body)=lower(spoken) and p.posted > now()-interval '5 minutes' and char_length(spoken) > 6)
    then return jsonb_build_object('why','again'); end if;
  if room_='gist' and on_ is null then
    if exists(select from campus_talk.posts p where p.owner=actor and p.room='gist' and p.parent is null and p.posted > now()-interval '30 seconds') then return jsonb_build_object('why','slow'); end if;
    if (select count(*) from campus_talk.posts p where p.owner=actor and p.room='gist' and p.parent is null and p.posted > now()-interval '24 hours') >= 20 then return jsonb_build_object('why','today'); end if;
  elsif (select count(*) from campus_talk.posts p where p.owner=actor and p.posted > now()-interval '20 seconds') >= 5
    or (select count(*) from campus_talk.posts p where p.owner=actor and p.posted > now()-interval '10 minutes') >= 60 then return jsonb_build_object('why','slow'); end if;
  insert into campus_talk.posts(owner,room,parent,body,ticket,answers) values(actor,room_,on_,spoken,key,answers_) returning * into sent;
  delete from campus_talk.posts p where p.id in (select o.id from campus_talk.posts o where o.posted < now()-case when o.room='gist' then interval '90 days' else interval '30 days' end limit 50);
  return jsonb_build_object('id',sent.id);
end $$;
revoke all on function public.campus_talk_v1(text,jsonb) from public, anon;
grant execute on function public.campus_talk_v1(text,jsonb) to authenticated;

create or replace function public.campus_mail_v1(
  operation text, username text default null, message_text text default null,
  request_id uuid default null, after_id bigint default null,
  blocked_names text[] default null, invisible boolean default null
) returns jsonb language plpgsql security definer set search_path='' as $$
declare
  actor uuid := auth.uid(); dest uuid; me text; target text := lower(btrim(username,' @'));
  prefs campus_mail.settings%rowtype; other campus_mail.settings%rowtype;
  item campus_mail.messages%rowtype; result jsonb;
  answers_ bigint := nullif(current_setting('campus.reply',true),'')::bigint; -- set by campus_reply_v1 below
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
      'text',q.body,'mine',q.sender=actor,'at',floor(extract(epoch from q.posted)*1000),'re',campus_mail.quote(actor,q.answers)) order by q.id),'[]')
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
    -- Only a message between these two people can be answered. If it has gone, the words are still sent.
    if not exists(select 1 from campus_mail.messages x where x.id=answers_ and ((x.sender=actor and x.recipient=dest) or (x.sender=dest and x.recipient=actor))) then answers_ := null; end if;
    insert into campus_mail.messages(sender,recipient,ticket,body,answers) values(actor,dest,request_id,msg,answers_) returning * into item;
    delete from campus_mail.messages where id in (select id from campus_mail.messages where posted<=now()-interval '30 days' limit 100);
  end if;
  return jsonb_build_object('id',item.id::text,'ticket',item.ticket,'mine',true,'who',target,'text',item.body,
    'at',floor(extract(epoch from item.posted)*1000),'re',campus_mail.quote(actor,item.answers));
end $$;
revoke all on function public.campus_mail_v1(text,text,text,uuid,bigint,text[],boolean) from public,anon;
grant execute on function public.campus_mail_v1(text,text,text,uuid,bigint,text[],boolean) to authenticated;

create or replace function public.campus_reply_v1(username text, message_text text, request_id uuid, reply_to bigint) returns jsonb language plpgsql security definer set search_path='' as $$
declare result jsonb;
begin
  perform set_config('campus.reply',coalesce(reply_to::text,''),true);
  result := public.campus_mail_v1('send',username,message_text,request_id);
  perform set_config('campus.reply','',true);
  return result;
end $$;
revoke all on function public.campus_reply_v1(text,text,uuid,bigint) from public,anon;
grant execute on function public.campus_reply_v1(text,text,uuid,bigint) to authenticated;
revoke all on all functions in schema campus_talk, campus_mail from public, anon, authenticated;
commit;
