-- Contact form submissions table
-- Stores every message sent via /contact page

CREATE TABLE IF NOT EXISTS public.contact_submissions (
  id            uuid          PRIMARY KEY DEFAULT gen_random_uuid(),
  name          text          NOT NULL,
  email         text          NOT NULL,
  phone         text,
  subject       text,
  message       text          NOT NULL,
  status        text          NOT NULL DEFAULT 'new',   -- new | read | replied
  created_at    timestamptz   NOT NULL DEFAULT now()
);

-- Index for admin queries (newest first)
CREATE INDEX IF NOT EXISTS contact_submissions_created_at_idx
  ON public.contact_submissions (created_at DESC);

-- Only service-role can read/write (no public RLS needed — submitted via API route)
ALTER TABLE public.contact_submissions ENABLE ROW LEVEL SECURITY;

-- No RLS policies: service role bypasses RLS automatically.
-- Anon/authenticated users cannot read or write this table directly.
