-- Run on staging after the messages migration. Requires three verified test users with no wallet.
begin;
do $$
declare ids uuid[]; k uuid:=gen_random_uuid(); result jsonb; retry jsonb;
begin
  select array_agg(id) into ids from (
    select u.id from auth.users u where u.email_confirmed_at is not null and u.deleted_at is null
      and u.banned_until is null and not exists(select from campus_wallet.accounts a where a.owner=u.id)
      order by u.created_at limit 3
  ) available;
  if coalesce(cardinality(ids),0)<>3 then raise exception 'need three verified test accounts'; end if;
  insert into campus_wallet.accounts(owner,handle) values
    (ids[1],'mail_ada'),(ids[2],'mail_bola'),(ids[3],'mail_ife');
  foreach k in array ids loop
    perform set_config('request.jwt.claim.sub',k::text,true);
    perform public.campus_mail_v1('sync');
  end loop;
  k:=gen_random_uuid();
  perform set_config('request.jwt.claim.sub',ids[1]::text,true);
  result:=public.campus_mail_v1('send','mail_bola','Meet at the gate',k);
  retry:=public.campus_mail_v1('send','mail_bola','Meet at the gate',k);
  if result->>'id' is null or result<>retry then raise exception 'send or retry'; end if;
  perform set_config('request.jwt.claim.sub',ids[3]::text,true);
  if public.campus_mail_v1('sync')->'lines' is distinct from '[]'::jsonb then raise exception 'private chat exposed'; end if;
  perform set_config('request.jwt.claim.sub',ids[2]::text,true);
  result:=public.campus_mail_v1('sync');
  if jsonb_array_length(result->'lines')<>1 or result#>>'{lines,0,who}' is distinct from 'mail_ada'
     or result#>>'{lines,0,mine}' is distinct from 'false' then raise exception 'offline delivery'; end if;
  if public.campus_mail_v1('sync',after_id=>(retry->>'id')::bigint)->'lines' is distinct from '[]'::jsonb
    then raise exception 'duplicate delivery'; end if;
  perform public.campus_mail_v1('settings',blocked_names=>array['mail_ada']);
  if public.campus_mail_v1('send','mail_ada','blocked',gen_random_uuid())->>'why' is distinct from 'unavailable'
    then raise exception 'outgoing block'; end if;
  perform set_config('request.jwt.claim.sub',ids[1]::text,true);
  if public.campus_mail_v1('send','mail_bola','blocked',gen_random_uuid())->>'why' is distinct from 'unavailable'
    then raise exception 'incoming block'; end if;
end $$;
rollback;
