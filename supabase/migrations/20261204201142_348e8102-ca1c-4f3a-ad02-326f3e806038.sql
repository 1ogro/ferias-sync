DROP FUNCTION public.save_calendar_sync(text, boolean, boolean);

GRANT INSERT (person_id, scope, include_pending), UPDATE (include_pending, token) ON public.calendar_sync_tokens TO authenticated;

CREATE POLICY "People create own calendar links" ON public.calendar_sync_tokens
  FOR INSERT TO authenticated WITH CHECK (person_id = public.current_person_id());
CREATE POLICY "People update own calendar links" ON public.calendar_sync_tokens
  FOR UPDATE TO authenticated USING (person_id = public.current_person_id())
  WITH CHECK (person_id = public.current_person_id());

CREATE OR REPLACE FUNCTION public.calendar_sync_token_guard()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    NEW.token := encode(extensions.gen_random_bytes(24), 'hex');
    NEW.access_count := 0;
    NEW.last_accessed_at := NULL;
    INSERT INTO public.audit_logs(entidade, entidade_id, acao, actor_id, payload)
    VALUES ('calendar_sync_tokens', NEW.id::text, 'CALENDAR_LINK_CREATED', NEW.person_id, jsonb_build_object('scope', NEW.scope));
  ELSIF NEW.token IS DISTINCT FROM OLD.token THEN
    NEW.token := encode(extensions.gen_random_bytes(24), 'hex');
    NEW.access_count := 0;
    NEW.last_accessed_at := NULL;
    INSERT INTO public.audit_logs(entidade, entidade_id, acao, actor_id, payload)
    VALUES ('calendar_sync_tokens', NEW.id::text, 'CALENDAR_LINK_ROTATED', NEW.person_id, jsonb_build_object('scope', NEW.scope));
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.calendar_sync_token_guard() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER trg_calendar_sync_token_guard BEFORE INSERT OR UPDATE ON public.calendar_sync_tokens
  FOR EACH ROW EXECUTE FUNCTION public.calendar_sync_token_guard();