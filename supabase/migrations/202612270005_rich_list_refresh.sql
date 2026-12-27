-- Supabase refuses a DELETE without a WHERE when it comes from the game (it is allowed in the SQL editor),
-- so the hourly list could not be made again. Same function, with a WHERE. Safe to run more than once.
begin;
create or replace function campus_rich.refresh(now_please boolean default false) returns timestamptz language plpgsql set search_path = '' as $$
declare last timestamptz;
begin
  select at into last from campus_rich.made;
  if not now_please and last >= date_trunc('hour',now()) then return last; end if;
  if not pg_try_advisory_xact_lock(727100) then return last; end if; -- someone else is making it
  delete from campus_rich.ranking where owner is not null;
  insert into campus_rich.ranking select b.owner,b.worth,b.gifted>0 and b.gifted*2>=b.worth from campus_rich.board b
    where b.shown and b.counts and b.seen_at > now()-interval '30 days';
  insert into campus_rich.made(at) values(now()) on conflict (only_one) do update set at=excluded.at;
  return now();
end $$;
revoke all on function campus_rich.refresh(boolean) from public, anon, authenticated;
select campus_rich.refresh(true);
commit;
