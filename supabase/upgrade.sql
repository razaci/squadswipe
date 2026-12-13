begin;
create table if not exists public.squad_records(
 bucket text not null, item text not null, doc jsonb not null,
 primary key(bucket,item)
);
create table if not exists public.squad_signal(id int primary key, revision bigint not null default 0);
alter table public.squad_records enable row level security;
alter table public.squad_signal enable row level security;
revoke all on public.squad_records,public.squad_signal from public,anon,authenticated;
grant select,insert,update,delete on public.squad_records to service_role;
grant select,insert,update on public.squad_signal to service_role;
grant select on public.squad_signal to anon,authenticated;
do $$ begin
 if not exists(select 1 from pg_policies where tablename='squad_signal' and policyname='signal_only') then
 create policy signal_only on public.squad_signal for select to anon,authenticated using(true);
 end if;
 if exists(select 1 from pg_publication where pubname='supabase_realtime') and not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and tablename='squad_signal') then
 alter publication supabase_realtime add table public.squad_signal;
 end if;
end $$;
insert into public.squad_signal values(1,0) on conflict do nothing;
create or replace function public.squad_read(player text) returns jsonb language sql stable security invoker set search_path='' as $$
 select case when exists(select from public.squad_records where bucket='meta' and item='version') then
 jsonb_build_object('rev',(select (doc::text)::bigint from public.squad_records where bucket='meta' and item='version'),
 'payload',jsonb_build_object(
 'users',coalesce((select jsonb_object_agg(item,doc) from public.squad_records where bucket='users'),'{}'::jsonb),
 'rooms',coalesce((select jsonb_object_agg(item,doc) from public.squad_records where bucket='rooms'),'{}'::jsonb),
 'logs',coalesce((select jsonb_object_agg(item,doc) from public.squad_records where bucket='logs' and (player='*' or player=any(string_to_array(item,'-')) or exists(select 1 from public.squad_records r where r.bucket='rooms' and r.item=squad_records.item and r.doc->'members' ? player))),'{}'::jsonb),
 'reports',(select doc from public.squad_records where bucket='meta' and item='reports'),
 'seq',(select doc from public.squad_records where bucket='meta' and item='seq')))
 else (select jsonb_build_object('rev',rev,'payload',payload) from public.squad_beta where id=1) end
$$;
create or replace function public.squad_apply(expected bigint, changes jsonb, notify_clients boolean) returns boolean language plpgsql security invoker set search_path='' as $$
declare old_state jsonb; v bigint; part text;
begin
 perform pg_advisory_xact_lock(22891041);
 select (doc::text)::bigint into v from public.squad_records where bucket='meta' and item='version';
 if v is null then
 select rev,payload into v,old_state from public.squad_beta where id=1 for update;
 if v is null or v<>expected then return false; end if;
 foreach part in array array['users','rooms','logs'] loop
 insert into public.squad_records select part,key,value from jsonb_each(old_state->part);
 end loop;
 insert into public.squad_records values ('meta','reports',old_state->'reports'),('meta','seq',old_state->'seq');
 end if;
 if v<>expected then return false; end if;
 delete from public.squad_records r using jsonb_array_elements(changes) as a(e)
 where r.bucket=e->>0 and r.item=e->>1 and e->2='null'::jsonb;
 insert into public.squad_records select e->>0,e->>1,e->2 from jsonb_array_elements(changes) a(e)
 where e->2<>'null'::jsonb on conflict(bucket,item) do update set doc=excluded.doc;
 insert into public.squad_records values('meta','version',to_jsonb(v+1)) on conflict(bucket,item) do update set doc=excluded.doc;
 if notify_clients then update public.squad_signal set revision=revision+1 where id=1; end if;
 return true;
end $$;
revoke all on function public.squad_read(text),public.squad_apply(bigint,jsonb,boolean) from public,anon,authenticated;
grant execute on function public.squad_read(text),public.squad_apply(bigint,jsonb,boolean) to service_role;
commit;
