-- Run after the migration against a disposable PostgreSQL database.
do $$
declare
  v_user uuid := '00000000-0000-4000-8000-000000000001';
  v_action text;
  v_ok boolean;
  v_oid oid;
  v_definer boolean;
  v_settings text[];
begin
  foreach v_action in array array[
    'kyc_status','kyc_prepare_upload','kyc_submit','kyc_admin_list','kyc_admin_decide'
  ] loop
    delete from private.pxs_api_rate_limits where user_id = v_user and action = v_action;
    v_ok := public.pxs_consume_api_rate_limit(v_user, v_action, 60, 1);
    if v_ok is distinct from true then raise exception 'First request rejected for %', v_action; end if;
    v_ok := public.pxs_consume_api_rate_limit(v_user, v_action, 60, 1);
    if v_ok is distinct from false then raise exception 'Second request was not rate limited for %', v_action; end if;
  end loop;

  select p.oid, p.prosecdef, p.proconfig
    into v_oid, v_definer, v_settings
  from pg_proc p
  join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.proname = 'pxs_consume_api_rate_limit';

  if v_oid is null then raise exception 'Rate-limit RPC is missing'; end if;
  if not v_definer then raise exception 'Rate-limit RPC must be SECURITY DEFINER'; end if;
  if not ('search_path=pg_catalog, private' = any(v_settings)) then
    raise exception 'Rate-limit RPC search_path is not pinned';
  end if;
  if has_function_privilege('authenticated', v_oid, 'EXECUTE') then
    raise exception 'authenticated must not execute rate-limit RPC directly';
  end if;
  if has_function_privilege('anon', v_oid, 'EXECUTE') then
    raise exception 'anon must not execute rate-limit RPC';
  end if;
  if not has_function_privilege('service_role', v_oid, 'EXECUTE') then
    raise exception 'service_role must execute rate-limit RPC';
  end if;

  begin
    perform public.pxs_consume_api_rate_limit(v_user, 'not_allowed', 60, 1);
    raise exception 'Unknown action unexpectedly accepted';
  exception when others then
    if sqlerrm = 'Unknown action unexpectedly accepted' then raise; end if;
  end;

  begin
    perform public.pxs_consume_api_rate_limit(v_user, 'kyc_status', 1, 1);
    raise exception 'Invalid window unexpectedly accepted';
  exception when others then
    if sqlerrm = 'Invalid window unexpectedly accepted' then raise; end if;
  end;
end $$;

select 'KYC rate-limit migration integration checks passed' as result;
