-- Run on staging after the dating migration. Requires four verified test users with no wallet. Changes nothing.
begin;
do $$
declare i uuid[]; r jsonb; n bigint;
begin
  select array_agg(id) into i from (select u.id from auth.users u where u.email_confirmed_at is not null and u.deleted_at is null and u.banned_until is null
    and not exists(select from campus_wallet.accounts a where a.owner=u.id) order by u.created_at limit 4) q;
  if coalesce(cardinality(i),0)<>4 then raise exception 'need four verified test accounts'; end if;
  insert into campus_wallet.accounts(owner,handle) values(i[1],'love_ada'),(i[2],'love_bola'),(i[3],'love_ife'),(i[4],'love_kid');
  -- Under 18: the answer stays, and nothing works.
  perform set_config('request.jwt.claim.sub',i[4]::text,true);
  if public.campus_love_v1('sync')->>'me' is distinct from 'new' then raise exception 'not new'; end if;
  perform public.campus_love_v1('open',null,'no');
  if public.campus_love_v1('open',null,'yes')->>'me' is distinct from 'under' then raise exception 'age answer changed'; end if;
  if public.campus_love_v1('ask','love_ada')->>'why' is distinct from 'closed' then raise exception 'a minor asked'; end if;
  perform set_config('request.jwt.claim.sub',i[1]::text,true);
  if public.campus_love_v1('ask','love_bola')->>'why' is distinct from 'closed' then raise exception 'asked before answering'; end if;
  perform public.campus_love_v1('open',null,'yes');
  -- Under 18, never answered and unknown all look the same.
  if public.campus_love_v1('ask','love_kid')->>'why' is distinct from 'unavailable' or public.campus_love_v1('ask','love_bola')->>'why' is distinct from 'unavailable'
    or public.campus_love_v1('ask','nobody_here')->>'why' is distinct from 'unavailable' or public.campus_love_v1('look','love_kid')->>'why' is distinct from 'unavailable' then raise exception 'told too much'; end if;
  perform set_config('request.jwt.claim.sub',i[2]::text,true); perform public.campus_love_v1('open',null,'yes');
  perform set_config('request.jwt.claim.sub',i[3]::text,true); perform public.campus_love_v1('open',null,'yes'); perform public.campus_love_v1('ask','love_bola');
  if public.campus_love_v1('accept','love_bola')->>'why' is distinct from 'gone' then raise exception 'accepted own ask'; end if;
  -- A no lasts a week.
  perform set_config('request.jwt.claim.sub',i[2]::text,true); perform public.campus_love_v1('decline','love_ife');
  perform set_config('request.jwt.claim.sub',i[3]::text,true);
  if public.campus_love_v1('ask','love_bola')->>'why' is distinct from 'later' then raise exception 'asked again at once'; end if;
  perform set_config('request.jwt.claim.sub',i[1]::text,true); perform public.campus_love_v1('ask','love_bola'); perform public.campus_love_v1('ask','love_ife');
  perform set_config('request.jwt.claim.sub',i[2]::text,true); r := public.campus_love_v1('accept','love_ada');
  if r#>>'{with,name}' is distinct from 'love_ada' then raise exception 'not together: %', r; end if;
  perform set_config('request.jwt.claim.sub',i[3]::text,true);
  if jsonb_array_length(public.campus_love_v1('sync')->'asks')<>0 or public.campus_love_v1('ask','love_ada')->>'why' is distinct from 'they_taken'
    or public.campus_love_v1('look','love_ada')#>>'{look,with}' is distinct from 'love_bola' then raise exception 'others'; end if;
  if public.campus_love_v1('gift',null,'flowers')->>'why' is distinct from 'single' then raise exception 'gift while single'; end if;

  perform set_config('request.jwt.claim.sub',i[1]::text,true); r := public.campus_love_v1('sync');
  if r#>>'{notes,0,kind}' is distinct from 'yes' then raise exception 'no news: %', r; end if; n := (r#>>'{notes,0,id}')::bigint;
  if jsonb_array_length(public.campus_love_v1('sync',null,null,n)->'notes')<>0 then raise exception 'news came twice'; end if;
  perform public.campus_love_v1('gift',null,'flowers');
  if public.campus_love_v1('gift',null,'flowers')->>'why' is distinct from 'today' then raise exception 'two gifts'; end if;
  perform public.campus_love_v1('date',null,'movie');
  if public.campus_love_v1('go')->>'why' is distinct from 'gone' then raise exception 'accepted own date'; end if;
  perform set_config('request.jwt.claim.sub',i[2]::text,true); r := public.campus_love_v1('go');
  if r#>>'{with,points}' is distinct from '7' or r#>>'{notes,0,item}' is distinct from 'flowers' or r->>'dated' is distinct from 'true' then raise exception 'date: %', r; end if;
  if public.campus_love_v1('date',null,'cafe')->>'why' is distinct from 'today' then raise exception 'two dates'; end if;
  -- Blocking ends it at once, and both are free.
  insert into campus_mail.settings(owner,blocked) values(i[2],array['love_ada']) on conflict (owner) do update set blocked=excluded.blocked;
  if public.campus_love_v1('sync')->'with' is distinct from 'null'::jsonb then raise exception 'block ignored'; end if;
  perform set_config('request.jwt.claim.sub',i[1]::text,true);
  if public.campus_love_v1('sync')->'with' is distinct from 'null'::jsonb or public.campus_love_v1('ask','love_bola')->>'why' is distinct from 'unavailable' then raise exception 'after block'; end if;
  if public.campus_love_v1('close')->>'me' is distinct from 'closed' or public.campus_love_v1('open',null,'yes')->>'me' is distinct from 'open' then raise exception 'switch'; end if;
end $$;
rollback;
