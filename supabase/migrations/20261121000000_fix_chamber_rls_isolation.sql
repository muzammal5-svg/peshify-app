-- Migration: Fix Chamber RLS Isolation
-- Purpose: Remove unrestricted public reads (qual = true) and enforce chamber-level isolation
--          so cases, clients, hearings, and notifications are only visible to their respective chamber.

BEGIN;

-- 1. Drop the leaky public SELECT policies with qual = true / OR true
DROP POLICY IF EXISTS "authenticated cases read" ON public.cases;
DROP POLICY IF EXISTS "authenticated clients read" ON public.clients;
DROP POLICY IF EXISTS "authenticated hearings read" ON public.hearings;
DROP POLICY IF EXISTS "authenticated notifications read" ON public.notifications;
DROP POLICY IF EXISTS "authenticated profiles read" ON public.profiles;
DROP POLICY IF EXISTS "authenticated firms read" ON public.firms;
DROP POLICY IF EXISTS "authenticated subscriptions read" ON public.subscriptions;

-- 2. Create chamber-isolated SELECT policies for CASES
CREATE POLICY "firm members select cases" ON public.cases
  FOR SELECT TO authenticated
  USING (
    ((firm_id = current_firm_id()) AND read_access(firm_id))
    OR is_super_admin()
  );

-- 3. Create chamber-isolated SELECT policies for CLIENTS
CREATE POLICY "firm members select clients" ON public.clients
  FOR SELECT TO authenticated
  USING (
    ((firm_id = current_firm_id()) AND read_access(firm_id))
    OR is_super_admin()
  );

-- 4. Create chamber-isolated SELECT policies for HEARINGS
CREATE POLICY "firm members select hearings" ON public.hearings
  FOR SELECT TO authenticated
  USING (
    ((firm_id = current_firm_id()) AND read_access(firm_id))
    OR is_super_admin()
  );

-- 5. Create user/chamber-isolated SELECT policies for NOTIFICATIONS
CREATE POLICY "users select notifications" ON public.notifications
  FOR SELECT TO authenticated
  USING (
    (user_id = auth.uid())
    OR is_super_admin()
  );

-- 6. Create chamber-isolated SELECT policies for PROFILES
-- Safe against infinite recursion: current_firm_id() & is_super_admin() are SECURITY DEFINER
CREATE POLICY "firm members select profiles" ON public.profiles
  FOR SELECT TO authenticated
  USING (
    (firm_id = current_firm_id())
    OR (id = auth.uid())
    OR is_super_admin()
  );

-- 7. Create chamber-isolated SELECT policies for FIRMS
CREATE POLICY "firm members select firms" ON public.firms
  FOR SELECT TO authenticated
  USING (
    (id = current_firm_id())
    OR is_super_admin()
  );

-- 8. Create chamber-isolated SELECT policies for SUBSCRIPTIONS
CREATE POLICY "firm members select subscriptions" ON public.subscriptions
  FOR SELECT TO authenticated
  USING (
    (firm_id = current_firm_id())
    OR is_super_admin()
  );

-- 9. Enforce security_invoker on the financial summary view
ALTER VIEW public.v_client_deals_summary SET (security_invoker = true);

COMMIT;
