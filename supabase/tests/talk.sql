-- Run on staging after the talk migration. Requires five verified test users with no wallet. Changes nothing.
begin;
do $$
declare i uuid[]; r jsonb; g jsonb; n bigint; w text; t uuid := gen_random_uuid(); k text := 'talk-test-pass';
  c record;
begin
  select array_agg(id) into i from (select u.id from auth.users u where u.email_confirmed_at is not null and u.deleted_at is null and u.banned_until is null
    and not exists(select from campus_wallet.accounts a where a.owner=u.id) order by u.created_at limit 5) q;
  if coalesce(cardinality(i),0)<>5 then raise exception 'need five verified test accounts'; end if;
  if has_function_privilege('anon','public.campus_talk_v1(text,jsonb)','execute') or has_schema_privilege('authenticated','campus_talk','usage') then raise exception 'too open'; end if;
  perform set_config('request.jwt.claim.sub',i[1]::text,true);
  begin perform public.campus_talk_v1('room','{"room":"all"}'); raise exception 'no username'; exception when others then if sqlerrm<>'verified_account_required' then raise; end if; end;
  insert into campus_wallet.accounts(owner,handle) values(i[1],'tk_ada'),(i[2],'tk_bola'),(i[3],'tk_ife'),(i[4],'tk_obi'),(i[5],'tk_uche');
  select coalesce(max(id),0) into n from campus_talk.posts;

  -- Say something; the same ticket is one message; everyone sees it, once.
  r := public.campus_talk_v1('post',jsonb_build_object('room','all','text',E'  Good  morning \u202Ecampus  ','ticket',t));
  if public.campus_talk_v1('post',jsonb_build_object('room','all','text','Good morning','ticket',t))->>'id' is distinct from r->>'id' then raise exception 'posted twice'; end if;
  perform set_config('request.jwt.claim.sub',i[2]::text,true);
  g := public.campus_talk_v1('room',jsonb_build_object('room','all','after',n));
  if jsonb_array_length(g->'lines')<>1 or g#>>'{lines,0,who}'<>'tk_ada' or (g#>>'{lines,0,mine}')::boolean or g#>>'{lines,0,text}' ~ U&'\202E' then raise exception 'room %',g; end if;
  g := public.campus_talk_v1('room',jsonb_build_object('room','all','after',r->'id')); if jsonb_array_length(g->'lines')<>0 or not g->'ids' @> (r->'id') then raise exception 'after %',g; end if;
  if jsonb_array_length(public.campus_talk_v1('room','{"room":"d:ZZZ"}')->'lines')<>0 then raise exception 'rooms mixed'; end if;
  g := public.campus_talk_v1('news',jsonb_build_object('dept','ZZZ','seen',jsonb_build_object('all',n))); if (g->>'all')::int<>1 or (g->>'dept')::int<>0 then raise exception 'news %',g; end if;
  if (public.campus_talk_v1('news','{}')->>'all')::int<>0 then raise exception 'first look should be quiet'; end if;

  -- Private details stay out, and swear words are starred. Ordinary talk with numbers is fine.
  for c in select * from (values('Call me 0803 123 4567','number'),('+234-803-123-4567','number'),('my acct 0123456789 gtb','number'),('go to bit.ly/x','link'),('https://evil.test','link'),('me@gmail.com','link'),('join wa.me/234','link')) x(text,why) loop
    r := public.campus_talk_v1('post',jsonb_build_object('room','all','text',c.text,'ticket',gen_random_uuid())); if r->>'why' is distinct from c.why then raise exception '% gave %',c.text,r; end if;
  end loop;
  foreach w in array array['Rent is 1,200,000 per year','CSC 201 by 10:00 in LT 2','I dey come.Wait for me','Play uniabujalife.xyz','cocktail and class assessment, Dickens, grape'] loop
    if campus_talk.private_bits(w) is not null or campus_talk.star(w)<>w then raise exception 'too strict: %',w; end if;
  end loop;
  if campus_talk.star('This FUUUCKING test is shit') <> 'This *** test is ***' then raise exception 'star %',campus_talk.star('This FUUUCKING test is shit'); end if;

  -- Limits: no repeats, five in twenty seconds, one gist every half minute.
  perform public.campus_talk_v1('post',jsonb_build_object('room','all','text','Who is at the library?','ticket',gen_random_uuid()));
  if public.campus_talk_v1('post',jsonb_build_object('room','all','text','who is at the LIBRARY?','ticket',gen_random_uuid()))->>'why' is distinct from 'again' then raise exception 'repeat'; end if;
  for x in 1..4 loop perform public.campus_talk_v1('post',jsonb_build_object('room','d:CSC','text','m'||x,'ticket',gen_random_uuid())); end loop;
  if public.campus_talk_v1('post',jsonb_build_object('room','d:CSC','text','m6','ticket',gen_random_uuid()))->>'why' is distinct from 'slow' then raise exception 'not slowed'; end if;

  -- Gist: like once, comment, and the author hears of it.
  perform set_config('request.jwt.claim.sub',i[1]::text,true);
  r := public.campus_talk_v1('post',jsonb_build_object('room','gist','text','Jollof hit different today','ticket',gen_random_uuid())); n := (r->>'id')::bigint;
  if public.campus_talk_v1('post',jsonb_build_object('room','gist','text','Another','ticket',gen_random_uuid()))->>'why' is distinct from 'slow' then raise exception 'gist flood'; end if;
  perform set_config('request.jwt.claim.sub',i[3]::text,true);
  perform public.campus_talk_v1('like',jsonb_build_object('post',n)); perform public.campus_talk_v1('like',jsonb_build_object('post',n));
  perform public.campus_talk_v1('post',jsonb_build_object('room','gist','on',n,'text','True!','ticket',gen_random_uuid()));
  g := public.campus_talk_v1('thread',jsonb_build_object('post',n));
  if g#>>'{posts,0,likes}'<>'1' or g#>>'{posts,0,liked}'<>'true' or g#>>'{posts,0,comments}'<>'1' or g#>>'{comments,0,text}'<>'True!' then raise exception 'thread %',g; end if;
  g := public.campus_talk_v1('gist'); if g#>>'{posts,0,id}'<>n::text then raise exception 'comment in the feed %',g; end if;
  perform public.campus_talk_v1('delete',jsonb_build_object('post',n)); if not exists(select from campus_talk.posts where id=n) then raise exception 'deleted another player''s post'; end if;
  perform set_config('request.jwt.claim.sub',i[1]::text,true);
  g := public.campus_talk_v1('news',jsonb_build_object('seen',jsonb_build_object('gist',n))); if g#>>'{gist,n}'<>'1' or g#>>'{gist,who}'<>'tk_ife' then raise exception 'not told %',g; end if;

  -- A block hides both ways, comments too.
  insert into campus_mail.settings(owner,blocked) values(i[1],array['tk_ife']) on conflict (owner) do update set blocked=excluded.blocked;
  if jsonb_array_length(public.campus_talk_v1('thread',jsonb_build_object('post',n))->'comments')<>0 then raise exception 'blocked comment shown'; end if;
  perform set_config('request.jwt.claim.sub',i[3]::text,true);
  if jsonb_array_length(public.campus_talk_v1('thread',jsonb_build_object('post',n))->'posts')<>0 or public.campus_talk_v1('post',jsonb_build_object('room','gist','on',n,'text','Hey','ticket',gen_random_uuid()))->>'why' is distinct from 'gone' then raise exception 'block ignored'; end if;
  update campus_mail.settings set blocked='{}' where owner=i[1];

  -- Three different reports take it down. One player cannot do it alone. The owner can put it back, and then it stays.
  for x in 2..4 loop
    perform set_config('request.jwt.claim.sub',i[x]::text,true);
    if (select hidden from campus_talk.posts where id=n) is not null then raise exception 'too soon'; end if;
    perform public.campus_talk_v1('report',jsonb_build_object('post',n,'reason','other')); perform public.campus_talk_v1('report',jsonb_build_object('post',n,'reason','other'));
  end loop;
  if (select hidden from campus_talk.posts where id=n) is distinct from 'reports' or (select count(*) from campus_reports.reports where reported=i[1])<>3 then raise exception 'not hidden'; end if;
  begin perform public.campus_admin_talk_v1('wrong'); raise exception 'open'; exception when others then if sqlerrm<>'not_admin' then raise; end if; end;
  insert into campus_admin.passes(pass,until) values(campus_admin.hash(k),now()+interval '1 day');
  g := public.campus_admin_talk_v1(k); if g#>>'{posts,0,id}'<>n::text or g#>>'{posts,0,flags}'<>'3' then raise exception 'reported first %',g->'posts'->0; end if;
  perform public.campus_admin_talk_v1(k,'show',n); perform set_config('request.jwt.claim.sub',i[5]::text,true); perform public.campus_talk_v1('report',jsonb_build_object('post',n,'reason','other'));
  if jsonb_array_length(public.campus_talk_v1('thread',jsonb_build_object('post',n))->'posts')<>1 then raise exception 'put back, then hidden again'; end if;
  perform public.campus_admin_talk_v1(k,'hide',n); if jsonb_array_length(public.campus_talk_v1('gist')->'posts')<>0 and public.campus_talk_v1('gist')#>>'{posts,0,id}'=n::text then raise exception 'still there'; end if;
  g := public.campus_admin_talk_v1(k,'mute',null,'@tk_uche',7); if g#>>'{muted,tk_uche}' is null then raise exception 'mute %',g; end if;
  if public.campus_talk_v1('post',jsonb_build_object('room','all','text','hello','ticket',gen_random_uuid()))->>'why' is distinct from 'muted' then raise exception 'muted player posted'; end if;
  perform public.campus_admin_talk_v1(k,'mute',null,'tk_uche',0); if public.campus_talk_v1('post',jsonb_build_object('room','all','text','hello','ticket',gen_random_uuid()))->>'id' is null then raise exception 'still muted'; end if;

  -- Someone who has left is not "online now".
  perform public.campus_ping_v1('{}'); if not (select (x->>'online')::boolean from jsonb_array_elements(campus_admin.stats()->'players') x where x->>'username'='tk_uche') then raise exception 'should be on'; end if;
  perform public.campus_around_v1('here','{"home":"giri"}'); perform public.campus_around_v1('leave');
  if (select (x->>'online')::boolean from jsonb_array_elements(campus_admin.stats()->'players') x where x->>'username'='tk_uche') then raise exception 'left, but still on'; end if;
end $$;
rollback;
