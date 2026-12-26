-- Add a second verification to existing team links without changing client records.
-- Apply once. Configure the PIN hash separately; do not commit credentials.
alter table public.panel_sessions add column pin_verified boolean not null default false;

create table public.panel_pin_config (
  singleton boolean primary key default true check (singleton),
  pin_hash text not null check (length(pin_hash) = 60)
);
create table public.panel_pin_attempts (
  link_id uuid primary key references public.panel_links(id) on delete cascade,
  attempts integer not null default 0 check (attempts >= 0),
  window_started_at timestamptz not null default now(),
  locked_until timestamptz
);
alter table public.panel_pin_config enable row level security;
alter table public.panel_pin_attempts enable row level security;
revoke all on public.panel_pin_config, public.panel_pin_attempts from public, anon, authenticated;
grant select on public.panel_pin_config to service_role;
grant select, insert, update on public.panel_pin_attempts to service_role;

-- Serialize attempts per valid private link, including concurrent requests.
-- Only the Edge Function service role can call this function.
create or replace function public.panel_open_with_pin(
  p_link_digest text, p_pin text, p_session_digest text
) returns text
language plpgsql security invoker set search_path = '' as $$
declare
  v_link uuid;
  v_hash text;
  v_attempts integer;
  v_started timestamptz;
  v_locked timestamptz;
  v_now timestamptz;
begin
  if p_link_digest is null or p_link_digest !~ '^[a-f0-9]{64}$'
      or p_session_digest is null or p_session_digest !~ '^[a-f0-9]{64}$'
      or p_pin is null or p_pin !~ '^[0-9]{4}$' then
    return 'denied';
  end if;
  select id into v_link from public.panel_links
    where digest = p_link_digest and revoked_at is null;
  if v_link is null then return 'denied'; end if;

  insert into public.panel_pin_attempts(link_id) values (v_link)
    on conflict (link_id) do nothing;
  select attempts, window_started_at, locked_until into v_attempts, v_started, v_locked
    from public.panel_pin_attempts where link_id = v_link for update;
  v_now := clock_timestamp();
  if v_locked is not null and v_locked > v_now then return 'locked'; end if;
  if v_locked is not null or v_started <= v_now - interval '15 minutes' then
    v_attempts := 0;
    v_started := v_now;
  end if;
  select pin_hash into v_hash from public.panel_pin_config where singleton;
  if v_hash is null then return 'unconfigured'; end if;
  if extensions.crypt(p_pin, v_hash) is distinct from v_hash then
    v_attempts := v_attempts + 1;
    update public.panel_pin_attempts set attempts = v_attempts,
      window_started_at = v_started,
      locked_until = case when v_attempts >= 5 then v_now + interval '15 minutes' else null end
      where link_id = v_link;
    return case when v_attempts >= 5 then 'locked' else 'denied' end;
  end if;

  -- The link may have been revoked while waiting for a concurrent attempt.
  if not exists (select 1 from public.panel_links where id = v_link and revoked_at is null) then
    return 'denied';
  end if;
  update public.panel_pin_attempts set attempts = 0, window_started_at = v_now, locked_until = null
    where link_id = v_link;
  insert into public.panel_sessions(digest, link_id, expires_at, pin_verified)
    values (p_session_digest, v_link, v_now + interval '7 days', true);
  return 'ok';
end;
$$;
revoke all on function public.panel_open_with_pin(text,text,text) from public, anon, authenticated;
grant execute on function public.panel_open_with_pin(text,text,text) to service_role;
