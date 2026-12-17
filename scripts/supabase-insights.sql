-- Run once in the SQL editor for your Strata Supabase project.
begin;
create schema if not exists strata_private;
revoke all on schema strata_private from public, anon, authenticated;
create table if not exists strata_private.daily (
  day date not null, metric text not null, bucket text not null,
  total bigint not null default 1, primary key(day,metric,bucket)
);
create table if not exists strata_private.inbox (
  id uuid primary key, seq bigint generated always as identity,
  day date not null, category text not null,
  rating smallint check (rating between 1 and 5),
  message text not null check (length(message) between 1 and 1500),
  reviewed boolean not null default false
);
create index if not exists inbox_order on strata_private.inbox(day desc,seq desc);
alter table strata_private.daily enable row level security;
alter table strata_private.inbox enable row level security;
revoke all on strata_private.daily, strata_private.inbox from public, anon, authenticated;

-- The server validates events and supplies the day and retention bounds in IST.
create or replace function public.strata_insights(payload jsonb)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  note jsonb := payload->'note';
begin
  delete from strata_private.daily where day < (payload->>'firstDay')::date;
  delete from strata_private.inbox where day < (payload->>'firstNote')::date;
  case payload->>'op'
    when 'count' then
      insert into strata_private.daily as d(day,metric,bucket)
        values ((payload->>'today')::date,payload->>'metric',payload->>'bucket')
        on conflict(day,metric,bucket) do update set total=d.total+1;
    when 'send' then
      insert into strata_private.inbox(id,day,category,rating,message)
        values ((note->>'id')::uuid,(payload->>'today')::date,note->>'category',
                (note->>'rating')::smallint,note->>'message');
    when 'review' then
      update strata_private.inbox set reviewed=(payload->>'reviewed')::boolean
        where id=(payload->>'id')::uuid;
    when 'delete' then
      delete from strata_private.inbox where id=(payload->>'id')::uuid;
    when 'read' then
      return jsonb_build_object(
        'counts',coalesce((select jsonb_agg(to_jsonb(d)) from strata_private.daily d),'[]'::jsonb),
        'notes',coalesce((select jsonb_agg(to_jsonb(n)-'seq' order by n.day desc,n.seq desc)
          from (select * from strata_private.inbox order by day desc,seq desc
                limit least(50,greatest(1,(payload->>'limit')::int))
                offset greatest(0,(payload->>'offset')::bigint)) n),'[]'::jsonb),
        'total',(select count(*) from strata_private.inbox),
        'unread',(select count(*) from strata_private.inbox where not reviewed)
      );
    else raise exception 'Unknown operation';
  end case;
  return null;
end;
$$;
revoke all on function public.strata_insights(jsonb) from public, anon, authenticated;
grant execute on function public.strata_insights(jsonb) to service_role;
commit;
