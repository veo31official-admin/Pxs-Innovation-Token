-- Preserve the existing owner-only access model while evaluating auth.uid() once per statement.
DROP POLICY IF EXISTS node_interest_insert_own ON public.node_interest_registrations;
CREATE POLICY node_interest_insert_own
ON public.node_interest_registrations
FOR INSERT
TO authenticated
WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS node_interest_select_own ON public.node_interest_registrations;
CREATE POLICY node_interest_select_own
ON public.node_interest_registrations
FOR SELECT
TO authenticated
USING ((SELECT auth.uid()) = user_id);
