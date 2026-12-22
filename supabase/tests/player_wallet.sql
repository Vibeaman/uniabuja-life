-- Disposable development project only. Requires two existing verified test accounts
-- without wallets. Every change is rolled back, including the test usernames.
begin;
do $$
declare
  players uuid[];
  a uuid;
  b uuid;
  send_id uuid := gen_random_uuid();
  result jsonb;
begin
  select array_agg(id) into players from (
    select id from auth.users where email_confirmed_at is not null and deleted_at is null
      and not exists(select 1 from campus_wallet.accounts where owner=id)
      order by created_at limit 2
  ) u;
  if coalesce(cardinality(players),0) <> 2 then raise exception 'need two verified test accounts'; end if;
  a := players[1]; b := players[2];
  perform set_config('request.jwt.claim.sub',a::text,true);
  perform public.campus_wallet_v1('register','test_sender');
  perform set_config('request.jwt.claim.sub',b::text,true);
  perform public.campus_wallet_v1('register','test_receiver');
  perform set_config('request.jwt.claim.sub',a::text,true);
  if public.campus_wallet_v1('lookup','TEST_RECEIVER') <> '{"username":"test_receiver"}'::jsonb then raise exception 'lookup failed'; end if;
  perform public.campus_wallet_v1('send','test_receiver',700,send_id);
  result := public.campus_wallet_v1('send','test_receiver',700,send_id);
  if (result->>'balance')::int <> 4300 or jsonb_array_length(result->'history') <> 1 then raise exception 'duplicate debit'; end if;
  begin
    perform public.campus_wallet_v1('send','test_receiver',701,send_id);
    raise exception 'changed replay accepted';
  exception when others then if sqlerrm <> 'ticket_mismatch' then raise; end if; end;
  begin
    perform public.campus_wallet_v1('send','test_receiver',4301,gen_random_uuid());
    raise exception 'overdraft';
  exception when others then if sqlerrm <> 'insufficient_balance' then raise; end if; end;
  begin
    perform public.campus_wallet_v1('send','test_sender',1,gen_random_uuid());
    raise exception 'self transfer';
  exception when others then if sqlerrm <> 'same_player' then raise; end if; end;
  perform set_config('request.jwt.claim.sub',b::text,true);
  result := public.campus_wallet_v1('view');
  if (result->>'balance')::int <> 5700 or result#>>'{history,0,username}' <> 'test_sender' then raise exception 'receipt missing'; end if;
  if has_function_privilege('anon','public.campus_wallet_v1(text,text,numeric,uuid)','EXECUTE')
    or has_schema_privilege('authenticated','campus_wallet','USAGE')
    or not has_function_privilege('authenticated','public.campus_wallet_v1(text,text,numeric,uuid)','EXECUTE')
    then raise exception 'unexpected access'; end if;
end;
$$;
rollback;
