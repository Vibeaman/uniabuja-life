-- Run on staging after the groups migration. Requires five verified test users with no wallet. Changes nothing.
begin;
do $$
declare i uuid[]; g jsonb; r jsonb; c text; id bigint;
begin
  select array_agg(q.id) into i from (select u.id from auth.users u where u.email_confirmed_at is not null and u.deleted_at is null and u.banned_until is null
    and not exists(select from campus_wallet.accounts a where a.owner=u.id) order by u.created_at limit 5) q;
  if coalesce(cardinality(i),0)<>5 then raise exception 'need five verified test accounts'; end if;
  insert into campus_wallet.accounts(owner,handle) values(i[1],'gr_ada'),(i[2],'gr_adamu'),(i[3],'gr_ife'),(i[4],'gr_obi'),(i[5],'gr_uche');
  perform set_config('request.jwt.claim.sub',i[3]::text,true);
  -- Search: an exact name first, hidden and blocked players never.
  g := public.campus_talk_v1('find','{"username":"@GR_ada"}')->'found'; if g#>>'{0,name}'<>'gr_ada' or g#>>'{1,name}'<>'gr_adamu' or jsonb_array_length(g)<>2 then raise exception 'find %',g; end if;
  if jsonb_array_length(public.campus_talk_v1('find','{"username":"adam"}')->'found')<1 or jsonb_array_length(public.campus_talk_v1('find','{"username":"g"}')->'found')<>0 or jsonb_array_length(public.campus_talk_v1('find','{"username":"%%"}')->'found')<>0 then raise exception 'find parts'; end if;
  insert into campus_mail.settings(owner,hidden) values(i[2],true) on conflict (owner) do update set hidden=true; insert into campus_mail.settings(owner,blocked) values(i[1],array['gr_ife']) on conflict (owner) do update set blocked=excluded.blocked;
  if jsonb_array_length(public.campus_talk_v1('find','{"username":"gr_ada"}')->'found')<>0 then raise exception 'found someone hidden or blocked'; end if;
  update campus_mail.settings set hidden=false, blocked='{}' where owner in (i[1],i[2]);

  perform set_config('request.jwt.claim.sub',i[1]::text,true);
  if public.campus_talk_v1('make','{"name":"x"}')->>'why' is distinct from 'bad_name' or public.campus_talk_v1('make','{"name":"fuck off"}')->>'why' is distinct from 'rude_name' or public.campus_talk_v1('make','{"name":"Call 08031234567"}')->>'why' is distinct from 'rude_name' then raise exception 'names'; end if;
  r := public.campus_talk_v1('make','{"name":"  Night   readers "}'); id := (r->>'id')::bigint; c := 'g:'||id; if r->>'name'<>'Night readers' then raise exception 'name %',r; end if;
  if public.campus_talk_v1('ask',jsonb_build_object('group',id,'username','nobody_x'))->>'why' is distinct from 'no_player' then raise exception 'ghost'; end if;
  perform public.campus_talk_v1('ask',jsonb_build_object('group',id,'username','@gr_adamu')); perform public.campus_talk_v1('ask',jsonb_build_object('group',id,'username','gr_ife'));
  perform public.campus_talk_v1('post',jsonb_build_object('room',c,'text','Secret plan','ticket',gen_random_uuid()));

  -- Asked is not in: they see the question, and nothing said inside.
  perform set_config('request.jwt.claim.sub',i[2]::text,true); g := public.campus_talk_v1('news','{}');
  if g#>>'{asks,0,name}'<>'Night readers' or g#>>'{asks,0,who}'<>'gr_ada' or jsonb_array_length(g->'groups')<>0 then raise exception 'asks %',g; end if;
  if public.campus_talk_v1('room',jsonb_build_object('room',c))->>'why' is distinct from 'not_in' or public.campus_talk_v1('post',jsonb_build_object('room',c,'text','hi','ticket',gen_random_uuid()))->>'why' is distinct from 'not_in' or public.campus_talk_v1('members',jsonb_build_object('group',id))->>'why' is distinct from 'no_group' then raise exception 'peeked'; end if;
  if public.campus_talk_v1('report',jsonb_build_object('post',(select max(p.id) from campus_talk.posts p where p.room=c),'reason','other'))->>'why' is distinct from 'gone' then raise exception 'reached a private message'; end if;
  if public.campus_talk_v1('ask',jsonb_build_object('group',id,'username','gr_uche'))->>'why' is distinct from 'no_group' then raise exception 'asked others in'; end if;
  perform public.campus_talk_v1('join',jsonb_build_object('group',id)); g := public.campus_talk_v1('news','{}');
  if g#>>'{groups,0,n}'<>'1' or g#>>'{groups,0,size}'<>'2' or g#>>'{groups,0,last,text}'<>'Secret plan' or (g#>>'{groups,0,mine}')::boolean then raise exception 'group card %',g; end if;
  if (public.campus_talk_v1('news',jsonb_build_object('seen',jsonb_build_object(c,999999999)))#>>'{groups,0,n}')<>'0' then raise exception 'seen'; end if;
  if public.campus_talk_v1('remove',jsonb_build_object('group',id,'username','gr_ada'))->>'why' is distinct from 'not_yours' or public.campus_talk_v1('rename',jsonb_build_object('group',id,'name','Mine now'))->>'why' is distinct from 'not_yours' then raise exception 'took over'; end if;
  perform public.campus_talk_v1('ask',jsonb_build_object('group',id,'username','gr_obi'));

  -- A no is a no for a week, and an outsider joins nothing.
  perform set_config('request.jwt.claim.sub',i[3]::text,true); perform public.campus_talk_v1('refuse',jsonb_build_object('group',id));
  perform set_config('request.jwt.claim.sub',i[5]::text,true); if public.campus_talk_v1('join',jsonb_build_object('group',id))->>'why' is distinct from 'no_group' then raise exception 'walked in'; end if;
  perform set_config('request.jwt.claim.sub',i[1]::text,true); if public.campus_talk_v1('ask',jsonb_build_object('group',id,'username','gr_ife'))->>'why' is distinct from 'asked' then raise exception 'asked again'; end if;

  -- The owner of the game reads only what was reported.
  insert into campus_admin.passes(pass,until) values(campus_admin.hash('grp-test'),now()+interval '1 day');
  if exists(select from jsonb_array_elements(public.campus_admin_talk_v1('grp-test')->'posts') p where p->>'room'=c) then raise exception 'private group shown'; end if;
  perform set_config('request.jwt.claim.sub',i[2]::text,true); perform public.campus_talk_v1('report',jsonb_build_object('post',(select max(p.id) from campus_talk.posts p where p.room=c),'reason','other'));
  if not exists(select from jsonb_array_elements(public.campus_admin_talk_v1('grp-test')->'posts') p where p->>'group'='Night readers') then raise exception 'report not shown'; end if;

  -- Removed means out. The maker leaving hands it on; the last one out closes it.
  perform set_config('request.jwt.claim.sub',i[4]::text,true); perform public.campus_talk_v1('join',jsonb_build_object('group',id));
  perform set_config('request.jwt.claim.sub',i[1]::text,true); g := public.campus_talk_v1('remove',jsonb_build_object('group',id,'username','gr_obi')); if jsonb_array_length(g->'members')<>2 then raise exception 'remove %',g; end if;
  perform set_config('request.jwt.claim.sub',i[4]::text,true); if public.campus_talk_v1('room',jsonb_build_object('room',c))->>'why' is distinct from 'not_in' then raise exception 'removed but reading'; end if;
  perform set_config('request.jwt.claim.sub',i[1]::text,true); perform public.campus_talk_v1('leave',jsonb_build_object('group',id));
  perform set_config('request.jwt.claim.sub',i[2]::text,true); if not (public.campus_talk_v1('members',jsonb_build_object('group',id))->>'mine')::boolean then raise exception 'not handed on'; end if;
  perform public.campus_talk_v1('leave',jsonb_build_object('group',id)); if exists(select from campus_talk.crews x where x.name='Night readers') or exists(select from campus_talk.posts p where p.room=c) then raise exception 'left behind'; end if;
end $$;
rollback;
