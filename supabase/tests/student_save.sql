-- Disposable development project only. Every change is rolled back.
-- Requires two verified test accounts without a saved student.
begin;
do $$
declare
  p uuid[]; r jsonb;
begin
  select array_agg(id) into p from (select id from auth.users where email_confirmed_at is not null and deleted_at is null
    and not exists(select 1 from campus_save.students where owner=id) order by created_at limit 2) u;
  if coalesce(cardinality(p),0) <> 2 then raise exception 'need two verified test accounts'; end if;
  perform set_config('request.jwt.claim.sub',p[1]::text,true);
  if public.campus_save_v1('load') <> '{"revision":0}'::jsonb then raise exception 'should start empty'; end if;
  r := public.campus_save_v1('store',0,'AAA','Ada · Day 1','student-one');
  if (r->>'revision')::int <> 1 then raise exception 'first save'; end if;
  r := public.campus_save_v1('store',1,'BBB','Ada · Day 2','student-one');
  if (r->>'revision')::int <> 2 then raise exception 'second save'; end if;
  r := public.campus_save_v1('store',1,'OLD','Ada · Day 1','student-one');
  if not (r->>'conflict')::boolean or (r->>'revision')::int <> 2 or r ? 'body' then raise exception 'an old device overwrote a newer save'; end if;
  if public.campus_save_v1('load')->>'body' <> 'BBB' then raise exception 'wrong body'; end if;
  if public.campus_save_v1('look') ? 'body' then raise exception 'look should be light'; end if;
  perform public.campus_save_v1('store',2,'NEW','Bola · Day 1','student-two');
  if (select spare_body from campus_save.students where owner=p[1]) <> 'BBB' then raise exception 'replaced student was not kept'; end if;
  perform set_config('request.jwt.claim.sub',p[2]::text,true);
  if public.campus_save_v1('load') <> '{"revision":0}'::jsonb then raise exception 'saw another player''s student'; end if;
  begin perform public.campus_save_v1('store',0,repeat('x',600001),'Big','student-big'); raise exception 'too big accepted';
  exception when others then if sqlerrm <> 'invalid_save' then raise; end if; end;
  begin perform public.campus_save_v1('store',0,'x','x','<script>'); raise exception 'bad id accepted';
  exception when others then if sqlerrm <> 'invalid_save' then raise; end if; end;
  perform set_config('request.jwt.claim.sub','',true);
  begin perform public.campus_save_v1('load'); raise exception 'stranger allowed';
  exception when others then if sqlerrm <> 'verified_account_required' then raise; end if; end;
  if has_function_privilege('anon','public.campus_save_v1(text,bigint,text,text,text)','EXECUTE')
    or has_schema_privilege('authenticated','campus_save','USAGE')
    or has_table_privilege('authenticated','campus_save.students','SELECT')
    or not has_function_privilege('authenticated','public.campus_save_v1(text,bigint,text,text,text)','EXECUTE')
    then raise exception 'unexpected access'; end if;
end $$;
rollback;
