-- Solo para un proyecto Supabase nuevo y vacío de AIVAN.
-- No modifica tablas previas ni copia datos. Si una tabla existe, aborta toda la instalación.
begin;

create table public.admin_users (
  email text primary key check (email = lower(btrim(email)) and email <> '')
);

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  business_name text not null,
  industry text not null,
  product_focus text,
  goal text not null,
  challenge text not null,
  service text not null,
  budget text,
  networks text[] not null default '{}',
  contact_name text not null,
  email text,
  phone text,
  city text,
  website text,
  source text not null default 'website',
  status text not null default 'nuevo' check (status in
    ('nuevo','revision','contactado','reunion','propuesta','cliente','cerrado','descartado')),
  privacy_consent_at timestamptz not null,
  privacy_notice_version text not null,
  utm jsonb not null default '{}',
  last_contacted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (coalesce(nullif(phone,''),nullif(email,'')) is not null)
);
create index leads_recent on public.leads (created_at desc);
create index leads_by_phone on public.leads (phone, created_at desc);
create index leads_by_email on public.leads (email, created_at desc);

create table public.lead_notes (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id),
  author_email text not null,
  body text not null check (btrim(body) <> ''),
  created_at timestamptz not null default now()
);
create index notes_per_lead on public.lead_notes (lead_id, created_at desc);

create function public.aivan_touch_lead() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
revoke execute on function public.aivan_touch_lead() from public, anon, authenticated;
create trigger leads_touch before update on public.leads
  for each row execute function public.aivan_touch_lead();

alter table public.admin_users enable row level security;
alter table public.leads enable row level security;
alter table public.lead_notes enable row level security;
revoke all on public.admin_users, public.leads, public.lead_notes from public, anon, authenticated;
grant select on public.admin_users, public.leads, public.lead_notes to authenticated;
grant update (status, last_contacted_at) on public.leads to authenticated;
grant insert (lead_id, author_email, body) on public.lead_notes to authenticated;
grant select, insert on public.leads to service_role;

-- El panel usa el correo verificado en la sesión de Supabase Auth.
-- Solo se puede leer la entrada propia. El alta de administradores es externa al panel.
create policy read_own_membership on public.admin_users for select to authenticated
  using (email = lower((select auth.jwt()) ->> 'email'));
create policy read_leads on public.leads for select to authenticated
  using (exists (select 1 from public.admin_users));
create policy edit_lead_status on public.leads for update to authenticated
  using (exists (select 1 from public.admin_users))
  with check (exists (select 1 from public.admin_users));
create policy read_notes on public.lead_notes for select to authenticated
  using (exists (select 1 from public.admin_users));
create policy write_own_notes on public.lead_notes for insert to authenticated
  with check (exists (select 1 from public.admin_users where email = author_email));

alter publication supabase_realtime add table public.leads, public.lead_notes;
commit;
