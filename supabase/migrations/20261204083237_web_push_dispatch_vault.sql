-- Dispatch notification pushes asynchronously without exposing service-role
-- credentials in a migration or public schema function.
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

CREATE SCHEMA IF NOT EXISTS push_private;
REVOKE ALL ON SCHEMA push_private FROM PUBLIC, anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION push_private.dispatch_push_on_notification()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog
AS $$
DECLARE
  v_dispatch_token TEXT;
BEGIN
  IF NEW.type = 'daily_summary' THEN
    RETURN NEW;
  END IF;

  SELECT decrypted_secret
  INTO v_dispatch_token
  FROM vault.decrypted_secrets
  WHERE name = 'push_dispatch_token'
  LIMIT 1;

  IF v_dispatch_token IS NULL OR v_dispatch_token = '' THEN
    RAISE WARNING '[push-dispatch] Secret push_dispatch_token is missing; notification % remains in-app only', NEW.id;
    RETURN NEW;
  END IF;

  PERFORM net.http_post(
    url := 'https://segliwpmvwnnmofvwuho.supabase.co/functions/v1/send-push',
    body := pg_catalog.jsonb_build_object(
      'notification_ids',
      pg_catalog.jsonb_build_array(NEW.id::TEXT)
    ),
    headers := pg_catalog.jsonb_build_object(
      'x-push-dispatch-token', v_dispatch_token,
      'Content-Type', 'application/json'
    ),
    timeout_milliseconds := 5000
  );

  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    RAISE WARNING '[push-dispatch] Could not schedule notification % (SQLSTATE %)', NEW.id, SQLSTATE;
    RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION push_private.dispatch_push_on_notification()
  FROM PUBLIC, anon, authenticated, service_role;

DROP TRIGGER IF EXISTS trg_dispatch_push_on_notification ON public.notifications;
CREATE TRIGGER trg_dispatch_push_on_notification
  AFTER INSERT ON public.notifications
  FOR EACH ROW
  EXECUTE FUNCTION push_private.dispatch_push_on_notification();