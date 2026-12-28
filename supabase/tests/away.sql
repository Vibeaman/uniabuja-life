-- Run on staging after the away migration. Requires four verified test users with no wallet. Changes nothing.
begin;
do $$
declare ids uuid[]; r jsonb; good jsonb := '{"home":"hostel-ob","faculty":"science","dept":"CSC","look":{"top":"polo","hat":"<b>","x1":"no","shoes":5}}';
begin
  select array_agg(id) into ids from (select u.id from auth.users u where u.email_confirmed_at is not null and u.deleted_at is null
    and u.banned_until is null and not exists(select from campus_wallet.accounts a where a.owner=u.id) order by u.created_at limit 4) q;
  if coalesce(cardinality(ids),0)<>4 then raise exception 'need four verified test accounts'; end if;
  insert into campus_wallet.accounts(owner,handle) values(ids[1],'away_ada'),(ids[2],'away_bola'),(ids[3],'away_ife'),(ids[4],'away_shy');
  for i in 1..4 loop perform set_config('request.jwt.claim.sub',ids[i]::text,true); perform public.campus_around_v1('here',good,i=4); end loop;

  perform set_config('request.jwt.claim.sub',ids[1]::text,true);
  r := public.campus_around_v1('here',good,false,array['away_ada','away_bola','away_shy','nobody_x'],true);
  if (select card->'look' from campus_play.cards where owner=ids[1]) is distinct from '{"top":"polo"}'::jsonb then raise exception 'card not cleaned'; end if;
  if r#>>'{status,away_bola,on}' is distinct from 'true' or r->'status' ?| array['away_ada','away_shy','nobody_x'] then raise exception 'status: %', r; end if;
  if r->'away' @> '[{"name":"away_bola"}]' then raise exception 'an active player shown as away'; end if;

  perform set_config('request.jwt.claim.sub',ids[2]::text,true); perform public.campus_around_v1('leave');
  perform set_config('request.jwt.claim.sub',ids[4]::text,true); perform public.campus_around_v1('leave');
  perform set_config('request.jwt.claim.sub',ids[1]::text,true);
  r := public.campus_around_v1('here',null,false,array['away_bola'],true);
  if not r->'away' @> '[{"name":"away_bola","card":{"home":"hostel-ob"}}]' or r#>>'{status,away_bola,on}' is distinct from 'false' then raise exception 'leaving: %', r; end if;
  if r->'away' @> '[{"name":"away_shy"}]' or r->'away' @> '[{"name":"away_ada"}]' then raise exception 'hidden player or self shown'; end if;

  insert into campus_mail.settings(owner,blocked) values(ids[2],array['away_ada']);
  r := public.campus_around_v1('here',null,false,array['away_bola'],true);
  if r->'away' @> '[{"name":"away_bola"}]' or r->'status' ? 'away_bola' then raise exception 'blocked player still seen'; end if;

  update campus_play.cards set seen_at=now()-interval '10 minutes' where owner=ids[3];
  if not public.campus_around_v1('here',null,false,null,true)->'away' @> '[{"name":"away_ife"}]' then raise exception 'silent player not away'; end if;
  update campus_play.cards set seen_at=now()-interval '73 hours' where owner=ids[3];
  if public.campus_around_v1('here',null,false,null,true)->'away' @> '[{"name":"away_ife"}]' then raise exception 'shown after 3 days'; end if;
end $$;
rollback;
