-- The owner's page also shows the real money that came in through the shop. Test payments are never counted.
-- Run 202612300001_shop.sql first.
begin;
create or replace function campus_admin.payments() returns jsonb language sql stable set search_path = '' as $$
  with o as (select x.*, (x.paid_at at time zone 'Africa/Lagos')::date as day from campus_pay.orders x where x.live),
  t as (select (now() at time zone 'Africa/Lagos')::date as today)
  select jsonb_build_object(
    'open', (select s.mode='live' from campus_pay.shop s),
    'today', (select coalesce(sum(o.naira),0) from o, t where o.status='paid' and o.day=t.today),
    'week', (select coalesce(sum(o.naira),0) from o, t where o.status='paid' and o.day>t.today-7),
    'total', (select coalesce(sum(o.naira),0) from o where o.status='paid'),
    'paid', (select count(*) from o where o.status='paid'),
    'buyers', (select count(distinct o.owner) from o where o.status='paid'),
    'list', (select coalesce(jsonb_agg(jsonb_build_object('ref',l.ref,'who',a.handle,'naira',l.naira,'cash',l.cash,'status',l.status,'at',coalesce(l.paid_at,l.made_at),
        'gift',l.gift,'collected',g.collected_at is not null,'gone',l.gift is not null and g.id is null) order by coalesce(l.paid_at,l.made_at) desc),'[]'::jsonb)
      from (select * from o where o.status<>'dropped' order by coalesce(o.paid_at,o.made_at) desc limit 200) l
        left join campus_wallet.accounts a on a.owner=l.owner left join campus_gifts.gifts g on g.id=l.gift)
  ) $$;
create or replace function campus_admin.stats() returns jsonb language sql stable set search_path = '' as $$
  select campus_admin.numbers() || jsonb_build_object('returns', campus_admin.returns(), 'payments', campus_admin.payments()) $$;
revoke all on all functions in schema campus_admin from public, anon, authenticated;
commit;
