-- Rollback Script for 20261121000000_fix_chamber_rls_isolation.sql

BEGIN;

DROP POLICY IF EXISTS "firm members select cases" ON public.cases;
DROP POLICY IF EXISTS "firm members select clients" ON public.clients;
DROP POLICY IF EXISTS "firm members select hearings" ON public.hearings;
DROP POLICY IF EXISTS "users select notifications" ON public.notifications;
DROP POLICY IF EXISTS "firm members select profiles" ON public.profiles;
DROP POLICY IF EXISTS "firm members select firms" ON public.firms;
DROP POLICY IF EXISTS "firm members select subscriptions" ON public.subscriptions;

CREATE POLICY "authenticated cases read" ON public.cases FOR SELECT TO public USING (true);
CREATE POLICY "authenticated clients read" ON public.clients FOR SELECT TO public USING (true);
CREATE POLICY "authenticated hearings read" ON public.hearings FOR SELECT TO public USING (true);
CREATE POLICY "authenticated notifications read" ON public.notifications FOR SELECT TO public USING ((user_id = auth.uid()) OR true);
CREATE POLICY "authenticated profiles read" ON public.profiles FOR SELECT TO public USING (true);
CREATE POLICY "authenticated firms read" ON public.firms FOR SELECT TO public USING (true);
CREATE POLICY "authenticated subscriptions read" ON public.subscriptions FOR SELECT TO public USING (true);

ALTER VIEW public.v_client_deals_summary SET (security_invoker = false);

COMMIT;
