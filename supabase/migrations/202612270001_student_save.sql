-- One saved student per player account. Reached only through the function below, which can only
-- ever touch the caller's own row. The save itself is packed by the game; nothing here reads it.
begin;
create schema campus_save;
revoke all on schema campus_save from public, anon, authenticated;
create table campus_save.students (
  owner uuid primary key references auth.users(id) on delete cascade,
  revision bigint not null default 1,
  student text not null check(student ~ '^[A-Za-z0-9-]{8,64}$'),
  label text not null check(char_length(label) between 1 and 80),
  body text not null check(octet_length(body) between 1 and 600000),
  saved_at timestamptz not null default clock_timestamp(),
  -- The last copy from an earlier day, or of the student this one replaced. For support only.
  spare_body text,
  spare_label text,
  spare_at timestamptz
);
alter table campus_save.students enable row level security;
revoke all on all tables in schema campus_save from public, anon, authenticated;

create function public.campus_save_v1(
  operation text, base_revision bigint default 0, save_body text default null,
  save_label text default null, student_id text default null
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  mine campus_save.students%rowtype;
begin
  if actor is null or not exists (
    select 1 from auth.users where id=actor and email_confirmed_at is not null
      and deleted_at is null and (banned_until is null or banned_until < now())
  ) then raise exception 'verified_account_required'; end if;
  if operation is null or operation not in ('look','load','store') then raise exception 'invalid_operation'; end if;
  -- Two devices saving at once take turns.
  select * into mine from campus_save.students s where s.owner=actor for update;
  if operation='store' then
    if save_body is null or octet_length(save_body) not between 1 and 600000
      or save_label is null or char_length(save_label) not between 1 and 80
      or student_id is null or student_id !~ '^[A-Za-z0-9-]{8,64}$' then raise exception 'invalid_save'; end if;
    if coalesce(mine.revision,0) <> coalesce(base_revision,0) then
      return jsonb_build_object('conflict',true,'revision',coalesce(mine.revision,0),'student',mine.student,'label',mine.label,'saved_at',mine.saved_at);
    end if;
    if mine.owner is null then
      insert into campus_save.students(owner,student,label,body) values(actor,student_id,save_label,save_body)
        on conflict (owner) do nothing returning * into mine;
      if mine.owner is null then -- another device saved first in the same instant
        select * into mine from campus_save.students s where s.owner=actor;
        return jsonb_build_object('conflict',true,'revision',mine.revision,'student',mine.student,'label',mine.label,'saved_at',mine.saved_at);
      end if;
    else
      update campus_save.students s set
        spare_body=case when s.student<>student_id or s.spare_at is null or s.spare_at < now()-interval '1 day' then s.body else s.spare_body end,
        spare_label=case when s.student<>student_id or s.spare_at is null or s.spare_at < now()-interval '1 day' then s.label else s.spare_label end,
        spare_at=case when s.student<>student_id or s.spare_at is null or s.spare_at < now()-interval '1 day' then now() else s.spare_at end,
        revision=s.revision+1, student=student_id, label=save_label, body=save_body, saved_at=clock_timestamp()
        where s.owner=actor returning * into mine;
    end if;
    return jsonb_build_object('revision',mine.revision,'saved_at',mine.saved_at);
  end if;
  if mine.owner is null then return jsonb_build_object('revision',0); end if;
  return jsonb_build_object('revision',mine.revision,'student',mine.student,'label',mine.label,'saved_at',mine.saved_at)
    || case when operation='load' then jsonb_build_object('body',mine.body) else '{}'::jsonb end;
end $$;
revoke all on function public.campus_save_v1(text,bigint,text,text,text) from public, anon;
grant execute on function public.campus_save_v1(text,bigint,text,text,text) to authenticated;
commit;
