-- Run on staging after the roommates migration. Requires four verified test users with no wallet. Changes nothing.
begin;
do $$
declare i uuid[]; r jsonb; house jsonb := '{"area":"giri","type":"selfcon","room":{"layout":"cosy","wall":"blue","equipped":{"bed":"mattress","desk":"<b>","rug":5}}}'; key text;
begin
  select array_agg(id) into i from (select u.id from auth.users u where u.email_confirmed_at is not null and u.deleted_at is null and u.banned_until is null
    and not exists(select from campus_wallet.accounts a where a.owner=u.id) order by u.created_at limit 4) q;
  if coalesce(cardinality(i),0)<>4 then raise exception 'need four verified test accounts'; end if;
  insert into campus_wallet.accounts(owner,handle) values(i[1],'home_ada'),(i[2],'home_bola'),(i[3],'home_ife'),(i[4],'home_eve');
  perform set_config('request.jwt.claim.sub',i[2]::text,true);
  if public.campus_home_v1('ask','home_ada')->>'why' is distinct from 'no_house' then raise exception 'asked someone with no house'; end if;
  if public.campus_home_v1('invite','home_ada')->>'why' is distinct from 'no_house' then raise exception 'invited without a house'; end if;
  perform set_config('request.jwt.claim.sub',i[1]::text,true);
  r := public.campus_home_v1('sync',null,house);
  if r#>'{home,room,equipped}' is distinct from '{"bed":"mattress"}'::jsonb or r#>>'{home,mine}' is distinct from 'true' then raise exception 'house: %', r; end if;
  perform public.campus_home_v1('invite','home_bola'); perform public.campus_home_v1('invite','home_ife');
  if public.campus_home_v1('accept','home_bola')->>'why' is distinct from 'gone' then raise exception 'a host accepted their own invitation'; end if;

  perform set_config('request.jwt.claim.sub',i[4]::text,true);
  if public.campus_home_v1('accept','home_ada')->>'why' is distinct from 'gone' or jsonb_array_length(public.campus_home_v1('sync')->'mates')<>0 then raise exception 'walked in uninvited'; end if;

  perform set_config('request.jwt.claim.sub',i[2]::text,true);
  perform public.campus_home_v1('sync',null,'{"area":"iddo","type":"faceme"}');
  r := public.campus_home_v1('accept','home_ada'); key := r#>>'{home,id}';
  if r#>>'{home,host}' is distinct from 'home_ada' or r#>>'{home,slot}' is distinct from '1' or r#>>'{mates,0,name}' is distinct from 'home_ada' then raise exception 'moved in: %', r; end if;
  -- A guest reporting their old house does not change where they live.
  if public.campus_home_v1('sync',null,'{"area":"iddo","type":"duplex"}')#>>'{home,area}' is distinct from 'giri' then raise exception 'guest moved the house'; end if;
  if public.campus_home_v1('invite','home_eve')->>'why' is distinct from 'no_house' then raise exception 'guest invited someone'; end if;

  perform set_config('request.jwt.claim.sub',i[3]::text,true);
  if public.campus_home_v1('accept','home_ada')->>'why' is distinct from 'full' then raise exception 'too many beds'; end if;
  if public.campus_home_v1('sync')->'home' is distinct from 'null'::jsonb then raise exception 'outsider sees the house'; end if;

  perform set_config('request.jwt.claim.sub',i[1]::text,true);
  if jsonb_array_length(public.campus_home_v1('sync',null,house)->'mates')<>1 then raise exception 'host does not see the guest'; end if;
  r := public.campus_home_v1('remove','home_bola');
  if jsonb_array_length(r->'mates')<>0 or r#>>'{home,id}'=key then raise exception 'moved out: %', r; end if;
  -- Asking from both sides is a yes.
  perform set_config('request.jwt.claim.sub',i[4]::text,true); perform public.campus_home_v1('ask','home_ada');
  perform set_config('request.jwt.claim.sub',i[1]::text,true);
  if jsonb_array_length(public.campus_home_v1('sync')->'asks')<>1 then raise exception 'request not shown'; end if;
  if public.campus_home_v1('invite','home_eve')#>>'{mates,0,name}' is distinct from 'home_eve' then raise exception 'both asked'; end if;
  -- Blocking ends it at once.
  insert into campus_mail.settings(owner,blocked) values(i[4],array['home_ada']) on conflict (owner) do update set blocked=excluded.blocked;
  if jsonb_array_length(public.campus_home_v1('sync')->'mates')<>0 or public.campus_home_v1('invite','home_eve')->>'why' is distinct from 'unavailable' then raise exception 'block ignored'; end if;
  -- Leaving off campus closes the house.
  if public.campus_home_v1('sync',null,'{}')->'home' is distinct from 'null'::jsonb then raise exception 'house still open'; end if;
end $$;
rollback;
