-- Usernames that sound official. Players cannot pick them; the owner can hand one out from the SQL editor:
--   select campus_wallet.give_name('current_username', 'vibeaman');
begin;
create table campus_wallet.reserved (handle text primary key);
alter table campus_wallet.reserved enable row level security;
revoke all on campus_wallet.reserved from public, anon, authenticated;
insert into campus_wallet.reserved values ('admin'),('administrator'),('moderator'),('support'),('official'),('uniabuja'),('uniabujalife'),('vibeaman'),('vibeamann');
create function campus_wallet.check_reserved() returns trigger language plpgsql set search_path = '' as $$
begin
  if exists(select 1 from campus_wallet.reserved r where r.handle=new.handle)
    and not exists(select 1 from campus_wallet.accounts a where a.owner=new.owner and a.handle=new.handle)
    then raise exception 'username_unavailable'; end if;
  return new;
end $$;
create trigger reserved_names before insert on campus_wallet.accounts for each row execute function campus_wallet.check_reserved();
create function campus_wallet.give_name(username text, new_name text) returns text language plpgsql set search_path = '' as $$
declare old text := lower(btrim(username,' @')); want text := lower(btrim(new_name,' @'));
begin
  if exists(select 1 from campus_wallet.accounts a where a.handle=want) then raise exception '% is taken', want; end if;
  update campus_wallet.accounts a set handle=want where a.handle=old;
  if not found then raise exception 'No player is called %', old; end if;
  return old || ' is now ' || want;
end $$;
revoke all on function campus_wallet.check_reserved(), campus_wallet.give_name(text,text) from public, anon, authenticated;
commit;
