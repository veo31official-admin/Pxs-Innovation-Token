-- Cover the actor_id foreign key for efficient referential checks.
CREATE INDEX IF NOT EXISTS pxs_job_application_review_audit_actor_id_idx
ON public.pxs_job_application_review_audit (actor_id);
