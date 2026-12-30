-- Extend the existing atomic per-user rate limiter with KYC action names.
-- Reuses the existing private table; no table or applicant data is created.
create or replace function public.pxs_consume_api_rate_limit(
  p_user_id uuid, p_action text, p_window_seconds integer, p_limit integer
) returns boolean
language plpgsql security definer
set search_path = pg_catalog, private
as $function$
declare v_count integer;
begin
  if p_user_id is null or p_action is null or p_action not in (
    'dashboard','sync_profile','start','complete','cancel','claim_daily',
    'tasks_list','task_submit','wallet_challenge','wallet_verify','wallet_status',
    'admin_overview','admin_list_referrals','admin_qualify_referral','admin_reject_referral',
    'admin_list_task_submissions','admin_review_task_submission','admin_list_members',
    'admin_set_member_badge','demo_claim_daily',
    'community_feed','community_create_post','community_create_comment',
    'community_toggle_like','community_toggle_comment_like','community_report_content',
    'community_delete_own_post','community_delete_own_comment','community_admin_reports',
    'community_admin_moderate_content','community_admin_resolve_report',
    'community_polls','community_cast_poll_vote','community_admin_create_poll',
    'community_admin_close_poll','community_recognitions','community_admin_publish_recognition',
    'community_admin_hide_recognition','community_submit_contribution',
    'community_my_contributions','community_admin_contribution_submissions',
    'community_admin_review_contribution',
    'kyc_status','kyc_prepare_upload','kyc_submit','kyc_admin_list','kyc_admin_decide'
  ) or p_window_seconds is null or p_window_seconds < 10 or p_window_seconds > 3600
    or p_limit is null or p_limit < 1 or p_limit > 1000 then
    raise exception 'Invalid rate limit parameters';
  end if;
  insert into private.pxs_api_rate_limits as current_limit
    (user_id, action, window_started_at, request_count)
  values (p_user_id, p_action, clock_timestamp(), 1)
  on conflict (user_id, action) do update
    set request_count = case
      when current_limit.window_started_at <= clock_timestamp() - make_interval(secs => p_window_seconds) then 1
      else current_limit.request_count + 1 end,
    window_started_at = case
      when current_limit.window_started_at <= clock_timestamp() - make_interval(secs => p_window_seconds) then clock_timestamp()
      else current_limit.window_started_at end
  returning request_count into v_count;
  return v_count <= p_limit;
end;
$function$;
revoke all on function public.pxs_consume_api_rate_limit(uuid,text,integer,integer) from public, anon, authenticated;
grant execute on function public.pxs_consume_api_rate_limit(uuid,text,integer,integer) to service_role;
