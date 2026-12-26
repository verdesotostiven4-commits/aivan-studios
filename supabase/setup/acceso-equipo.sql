-- Ninguno de los dos secretos se guarda en claro. Un enlace puede abrir varias sesiones.
create table public.panel_links (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  digest text unique not null check (digest ~ '^[a-f0-9]{64}$'),
  created_at timestamptz not null default now(),
  revoked_at timestamptz
);
create table public.panel_sessions (
  digest text primary key check (digest ~ '^[a-f0-9]{64}$'),
  link_id uuid not null references public.panel_links(id) on delete cascade,
  expires_at timestamptz not null
);
create index panel_sessions_link on public.panel_sessions(link_id);
create index panel_sessions_expiration on public.panel_sessions(expires_at);
alter table public.panel_links enable row level security;
alter table public.panel_sessions enable row level security;
revoke all on public.panel_links, public.panel_sessions from public, anon, authenticated;
grant select on public.panel_links to service_role;
grant select, insert, delete on public.panel_sessions to service_role;
grant select, insert on public.lead_notes to service_role;
grant update (status, last_contacted_at) on public.leads to service_role;
create or replace function public.aivan_touch_lead() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.status = 'contactado' and old.last_contacted_at is null then
    new.last_contacted_at := now();
  end if;
  new.updated_at := now();
  return new;
end;
$$;
