create table if not exists public.squad_beta (
 id integer primary key check (id=1),
 rev integer not null default 0,
 payload jsonb not null
);
alter table public.squad_beta enable row level security;
revoke all on public.squad_beta from public, anon, authenticated;
grant select,update on public.squad_beta to service_role;
insert into public.squad_beta(id,payload) values (1,'{"users":{},"logs":{},"rooms":{},"seq":0,"reports":[]}'::jsonb) on conflict do nothing;
