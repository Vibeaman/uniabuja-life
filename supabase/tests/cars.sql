-- Run on staging after the camry migration. Requires three verified test users with no wallet. Changes nothing.
begin;
do $$
declare i uuid[]; r jsonb;
begin
  select array_agg(q.id) into i from (select u.id from auth.users u where u.email_confirmed_at is not null and u.deleted_at is null and u.banned_until is null and not exists(select from campus_wallet.accounts a where a.owner=u.id) order by u.created_at limit 3) q;
  if coalesce(cardinality(i),0)<>3 then raise exception 'need three verified test accounts'; end if;
  insert into campus_wallet.accounts(owner,handle) values(i[1],'car_ada'),(i[2],'car_bola'),(i[3],'car_ife');
  -- Bought with money the bank knew about: theirs. Sold: gone.
  perform set_config('request.jwt.claim.sub',i[1]::text,true);
  if public.campus_cars_v1()<>'[]' then raise exception 'cars from nowhere'; end if;
  perform public.campus_bank_v1('car-student-a',20000); update campus_bank.students set liquid=700000, wealth=700000 where owner=i[1];
  r := public.campus_bank_v1('car-student-a',50000,'{"car:golf":650000}'); if (r->>'cut')::int<>0 or public.campus_cars_v1()<>'["golf"]' then raise exception 'honest golf % %',r,public.campus_cars_v1(); end if;
  -- Then a G-Wagon typed into the save: not shown, not counted, and the real car stays.
  r := public.campus_bank_v1('car-student-a',50000,'{"car:golf":650000,"car:gwagon":38000000}'); if public.campus_cars_v1()<>'["golf"]' then raise exception 'fake gwagon shown'; end if;
  if (select s.assets ? 'car:gwagon' from campus_bank.students s where s.owner=i[1]) then raise exception 'fake gwagon counted'; end if;
  -- Asking again and again changes nothing, and neither does claiming it was cheap.
  perform public.campus_bank_v1('car-student-a',0,'{"car:golf":650000,"car:gwagon":1}'); perform public.campus_bank_v1('car-student-a',0,'{"car:golf":1,"car:gwagon":0}'); if public.campus_cars_v1()<>'["golf"]' then raise exception 'cheap gwagon'; end if;
  perform public.campus_bank_v1('car-student-a',0,'{"car:golf":650000,"car:tank":5}'); if public.campus_cars_v1()<>'["golf"]' then raise exception 'tank'; end if;
  perform public.campus_bank_v1('car-student-a',0,'{}'); if public.campus_cars_v1()<>'[]' then raise exception 'sold car still shown'; end if;
  -- Daddy's Camry: there from the start, or never. A student from before 5 January 2027 may have begun on an older copy of the game.
  update campus_bank.students set opened_at='2026-12-28 12:00+01', camry=false where owner=i[1]; perform public.campus_bank_v1('car-student-a',0,'{"car:camry":0}'); if public.campus_cars_v1()<>'["camry"]' then raise exception 'older copy lost the camry'; end if;
  perform public.campus_bank_v1('car-student-a',0,'{}'); update campus_bank.students set opened_at='2027-02-01', camry=false where owner=i[1];
  perform public.campus_bank_v1('car-student-a',0,'{"car:camry":0}'); if public.campus_cars_v1()<>'[]' then raise exception 'late camry'; end if;
  perform set_config('request.jwt.claim.sub',i[2]::text,true); perform public.campus_bank_v1('car-student-b',120000,'{"car:camry":0}'); perform public.campus_bank_v1('car-student-b',121000,'{"car:camry":0}'); if public.campus_cars_v1()<>'["camry"]' then raise exception 'camry %',public.campus_cars_v1(); end if;
  -- A brand new student cannot arrive in a car they could not have bought.
  perform set_config('request.jwt.claim.sub',i[3]::text,true); perform public.campus_bank_v1('car-student-c',5000,'{"car:gwagon":38000000}'); if public.campus_cars_v1()<>'[]' then raise exception 'arrived in a gwagon'; end if;
end $$;
rollback;
