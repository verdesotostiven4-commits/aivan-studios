-- Synthetic PIN and link; the transaction always rolls back if run as a script.
begin;
do $test$
declare
  v_link uuid;
  v_digest text := encode(extensions.gen_random_bytes(32),'hex');
  v_session text := encode(extensions.gen_random_bytes(32),'hex');
  v_legacy text := encode(extensions.gen_random_bytes(32),'hex');
  v_result text;
begin
  insert into public.panel_pin_config(singleton,pin_hash) values (true,extensions.crypt('2468',extensions.gen_salt('bf',4))) on conflict(singleton) do update set pin_hash=excluded.pin_hash;
  insert into public.panel_links(label,digest) values ('prueba transaccional de PIN',v_digest) returning id into v_link;
  insert into public.panel_sessions(digest,link_id,expires_at) values(v_legacy,v_link,now()+interval '1 day');
  if (select pin_verified from public.panel_sessions where digest=v_legacy) then raise exception 'legacy session accepted'; end if;
  if public.panel_open_with_pin(v_digest,'',v_session) <> 'denied' then raise exception 'missing PIN accepted'; end if;
  for i in 1..4 loop
    if public.panel_open_with_pin(v_digest,'9999',v_session) <> 'denied' then raise exception 'wrong PIN accepted'; end if;
  end loop;
  if public.panel_open_with_pin(v_digest,'9999',v_session) <> 'locked' then raise exception 'rate limit failed'; end if;
  if public.panel_open_with_pin(v_digest,'2468',v_session) <> 'locked' then raise exception 'lockout bypassed'; end if;
  update public.panel_pin_attempts set locked_until=now()-interval '1 second' where link_id=v_link;
  if public.panel_open_with_pin(v_digest,'2468',v_session) <> 'ok' then raise exception 'correct PIN rejected after unlock'; end if;
  if not exists (select 1 from public.panel_sessions where digest=v_session and pin_verified and expires_at>now()) then raise exception 'verified session missing'; end if;
  update public.panel_links set revoked_at=now() where id=v_link;
  if public.panel_open_with_pin(v_digest,'2468',repeat('c',64)) <> 'denied' then raise exception 'revoked link accepted'; end if;
  if has_function_privilege('anon','public.panel_open_with_pin(text,text,text)','execute')
     or has_function_privilege('authenticated','public.panel_open_with_pin(text,text,text)','execute')
     or not has_function_privilege('service_role','public.panel_open_with_pin(text,text,text)','execute') then raise exception 'bad RPC privileges'; end if;
  if has_table_privilege('anon','public.panel_pin_config','select') or has_table_privilege('authenticated','public.panel_pin_config','select') then raise exception 'PIN hash exposed'; end if;
end;
$test$;
rollback;
