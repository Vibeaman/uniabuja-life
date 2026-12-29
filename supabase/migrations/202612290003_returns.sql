-- Do new players come back? Three numbers for the owner's page, and the same by the day people joined.
-- A day only counts once it is over, and only days since the game began counting play time can be judged.
begin;
create or replace function campus_admin.returns() returns jsonb language sql stable set search_path = '' as $$
  with t as (select (now() at time zone 'Africa/Lagos')::date as today, (select min(d.day) from campus_play.days d) as began),
  who as (
    select a.owner, (u.created_at at time zone 'Africa/Lagos')::date as joined
    from campus_wallet.accounts a join auth.users u on u.id=a.owner
  ),
  judged as (
    select w.joined, n.after,
      case when n.after=1 then exists(select 1 from campus_play.days d where d.owner=w.owner and d.day=w.joined+1)
        else exists(select 1 from campus_play.days d where d.owner=w.owner and d.day>=w.joined+n.after and d.day<t.today) end as back
    from who w cross join t cross join (values (1),(3),(7)) n(after)
    where w.joined+n.after > t.began and w.joined+n.after < t.today
  )
  select jsonb_build_object(
    'after', (select jsonb_agg(jsonb_build_object('days',n.after,'of',coalesce(j.of,0),'back',coalesce(j.back,0)) order by n.after)
      from (values (1),(3),(7)) n(after)
        left join (select after, count(*) as of, count(*) filter (where back) as back from judged group by after) j on j.after=n.after),
    'joined', (select coalesce(jsonb_agg(jsonb_build_object('day',g.joined,'players',g.players,'after',g.after) order by g.joined desc),'[]'::jsonb) from (
      select w.joined, count(*) as players,
        (select jsonb_object_agg(q.after,q.back) from (select j.after, count(*) filter (where j.back) as back from judged j where j.joined=w.joined group by j.after) q) as after
      from who w cross join t where w.joined > t.today-14 group by w.joined) g)
  ) $$;

-- The page asks for its numbers once; these come along with them.
do $$ begin
  if to_regprocedure('campus_admin.numbers()') is null then alter function campus_admin.stats() rename to numbers; end if;
end $$;
create or replace function campus_admin.stats() returns jsonb language sql stable set search_path = '' as $$
  select campus_admin.numbers() || jsonb_build_object('returns', campus_admin.returns()) $$;
revoke all on all functions in schema campus_admin from public, anon, authenticated;
commit;
