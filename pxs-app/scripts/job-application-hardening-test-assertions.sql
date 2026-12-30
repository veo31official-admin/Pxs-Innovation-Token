do $$
declare
  v_fn oid;
  v_user uuid := '10000000-0000-4000-8000-000000000001';
  v_result boolean;
begin
  select p.oid into v_fn
  from pg_proc p join pg_namespace n on n.oid=p.pronamespace
  where n.nspname='public' and p.proname='pxs_submit_job_application';

  if v_fn is null then raise exception 'Job application RPC missing'; end if;
  if not (select prosecdef from pg_proc where oid=v_fn) then
    raise exception 'Job application RPC must remain SECURITY DEFINER';
  end if;
  if not exists (
    select 1 from pg_proc
    where oid=v_fn
      and replace(array_to_string(proconfig, ','), ' ', '') =
        'search_path=pg_catalog,public,auth,storage,private,pg_temp'
  ) then
    raise exception 'Job application RPC search_path is not pinned as expected';
  end if;
  if has_function_privilege('anon', v_fn, 'EXECUTE') then
    raise exception 'anon must not execute job application RPC';
  end if;
  if not has_function_privilege('authenticated', v_fn, 'EXECUTE') then
    raise exception 'authenticated must execute job application RPC';
  end if;

  if has_schema_privilege('authenticated','private','USAGE')
     or has_schema_privilege('anon','private','USAGE') then
    raise exception 'Browser roles must not access private schema';
  end if;
  if has_function_privilege('authenticated',
      'private.pxs_consume_job_application_rate_limit(uuid,text,integer,integer)',
      'EXECUTE') then
    raise exception 'authenticated must not execute private limiter';
  end if;
  if has_table_privilege('authenticated',
      'private.pxs_job_application_rate_limits','SELECT') then
    raise exception 'authenticated must not read private limiter table';
  end if;

  v_result := private.pxs_consume_job_application_rate_limit(v_user,'job_application_submit',3600,3);
  if not v_result then raise exception 'First request should be allowed'; end if;
  v_result := private.pxs_consume_job_application_rate_limit(v_user,'job_application_submit',3600,3);
  if not v_result then raise exception 'Second request should be allowed'; end if;
  v_result := private.pxs_consume_job_application_rate_limit(v_user,'job_application_submit',3600,3);
  if not v_result then raise exception 'Third request should be allowed'; end if;
  v_result := private.pxs_consume_job_application_rate_limit(v_user,'job_application_submit',3600,3);
  if v_result then raise exception 'Fourth request must be throttled'; end if;


  begin
    perform private.pxs_consume_job_application_rate_limit(v_user, null, 3600, 3);
    raise exception 'Null action must be rejected';
  exception when others then
    if sqlerrm = 'Null action must be rejected' then raise; end if;
  end;

  begin
    perform private.pxs_consume_job_application_rate_limit(v_user, 'job_application_submit', null, 3);
    raise exception 'Null window must be rejected';
  exception when others then
    if sqlerrm = 'Null window must be rejected' then raise; end if;
  end;

  begin
    perform private.pxs_consume_job_application_rate_limit(v_user, 'job_application_submit', 3600, null);
    raise exception 'Null limit must be rejected';
  exception when others then
    if sqlerrm = 'Null limit must be rejected' then raise; end if;
  end;

  if (select request_count from private.pxs_job_application_rate_limits
      where user_id=v_user and action='job_application_submit') <> 4 then
    raise exception 'Rate-limit counter did not increment atomically';
  end if;
end;
$$;

select 'Job application hardening migration integration tests passed' as result;
