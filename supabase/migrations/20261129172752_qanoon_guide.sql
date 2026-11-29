CREATE TABLE public.qg_chats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT 'New chat',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT qg_chats_id_user_id_key UNIQUE (id, user_id)
);

CREATE INDEX qg_chats_user_id_updated_at_idx
  ON public.qg_chats (user_id, updated_at DESC);

CREATE TABLE public.qg_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chat_id UUID NOT NULL,
  user_id UUID NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  content TEXT NOT NULL,
  sources JSONB NOT NULL DEFAULT '[]'::JSONB,
  language TEXT NOT NULL DEFAULT 'en',
  parent_message_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT qg_messages_role_check CHECK (role IN ('user', 'assistant')),
  CONSTRAINT qg_messages_id_user_id_key UNIQUE (id, user_id),
  CONSTRAINT qg_messages_chat_owner_fkey
    FOREIGN KEY (chat_id, user_id)
    REFERENCES public.qg_chats (id, user_id)
    ON DELETE CASCADE,
  CONSTRAINT qg_messages_parent_owner_fkey
    FOREIGN KEY (parent_message_id, user_id)
    REFERENCES public.qg_messages (id, user_id)
    ON DELETE SET NULL (parent_message_id)
);

CREATE INDEX qg_messages_user_id_idx
  ON public.qg_messages (user_id);
CREATE INDEX qg_messages_chat_id_user_id_created_at_idx
  ON public.qg_messages (chat_id, user_id, created_at);
CREATE INDEX qg_messages_parent_message_id_user_id_idx
  ON public.qg_messages (parent_message_id, user_id);

CREATE TABLE public.qg_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id UUID NOT NULL,
  user_id UUID NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  rating SMALLINT NOT NULL,
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT qg_feedback_rating_check CHECK (rating IN (-1, 1)),
  CONSTRAINT qg_feedback_message_owner_fkey
    FOREIGN KEY (message_id, user_id)
    REFERENCES public.qg_messages (id, user_id)
    ON DELETE CASCADE
);

CREATE INDEX qg_feedback_message_id_user_id_idx
  ON public.qg_feedback (message_id, user_id);
CREATE INDEX qg_feedback_user_id_idx
  ON public.qg_feedback (user_id);

CREATE TABLE public.qg_usage (
  user_id UUID NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  day DATE NOT NULL DEFAULT CURRENT_DATE,
  count INTEGER NOT NULL DEFAULT 0,
  CONSTRAINT qg_usage_pkey PRIMARY KEY (user_id, day),
  CONSTRAINT qg_usage_count_nonnegative CHECK (count >= 0)
);

ALTER TABLE public.qg_chats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.qg_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.qg_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.qg_usage ENABLE ROW LEVEL SECURITY;

CREATE POLICY "qg_chats_select_own" ON public.qg_chats
  FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id);
CREATE POLICY "qg_chats_insert_own" ON public.qg_chats
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY "qg_chats_update_own" ON public.qg_chats
  FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY "qg_chats_delete_own" ON public.qg_chats
  FOR DELETE TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "qg_messages_select_own" ON public.qg_messages
  FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id);
CREATE POLICY "qg_messages_insert_own" ON public.qg_messages
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY "qg_messages_update_own" ON public.qg_messages
  FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY "qg_messages_delete_own" ON public.qg_messages
  FOR DELETE TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "qg_feedback_select_own" ON public.qg_feedback
  FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id);
CREATE POLICY "qg_feedback_insert_own" ON public.qg_feedback
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY "qg_feedback_update_own" ON public.qg_feedback
  FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY "qg_feedback_delete_own" ON public.qg_feedback
  FOR DELETE TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "qg_usage_select_own" ON public.qg_usage
  FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id);

REVOKE ALL ON TABLE
  public.qg_chats,
  public.qg_messages,
  public.qg_feedback,
  public.qg_usage
FROM anon, PUBLIC;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.qg_chats, public.qg_messages, public.qg_feedback
TO authenticated;

GRANT SELECT ON TABLE public.qg_usage TO authenticated;
