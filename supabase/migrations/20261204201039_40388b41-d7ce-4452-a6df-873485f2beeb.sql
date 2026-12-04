CREATE TABLE public.calendar_sync_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  person_id text NOT NULL REFERENCES public.people(id) ON DELETE CASCADE,
  scope text NOT NULL DEFAULT 'SELF',
  include_pending boolean NOT NULL DEFAULT true,
  token text NOT NULL UNIQUE DEFAULT encode(extensions.gen_random_bytes(24), 'hex'),
  last_accessed_at timestamptz,
  access_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT calendar_sync_tokens_scope_check CHECK (scope IN ('SELF','TEAM','ALL')),
  CONSTRAINT calendar_sync_tokens_person_scope_key UNIQUE (person_id, scope)
);
GRANT SELECT ON public.calendar_sync_tokens TO authenticated;
GRANT ALL ON public.calendar_sync_tokens TO service_role;
ALTER TABLE public.calendar_sync_tokens ENABLE ROW LEVEL SECURITY;
CREATE POLICY "People read own calendar links" ON public.calendar_sync_tokens
  FOR SELECT TO authenticated USING (person_id = public.current_person_id());
CREATE TRIGGER trg_calendar_sync_tokens_updated BEFORE UPDATE ON public.calendar_sync_tokens
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Alcance permitido para uma pessoa (usado apenas por rotinas internas)
CREATE OR REPLACE FUNCTION public.calendar_scope_allowed(_person_id text, _scope text)
RETURNS boolean LANGUAGE sql STABLE SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.people p
    WHERE p.id = _person_id AND p.ativo IS DISTINCT FROM false
      AND CASE _scope
        WHEN 'SELF' THEN true
        WHEN 'TEAM' THEN p.is_admin IS TRUE OR p.papel IN ('GESTOR','GERENTE','DIRETOR','ADMIN')
          OR EXISTS (SELECT 1 FROM public.people r WHERE r.gestor_id = p.id AND r.ativo IS DISTINCT FROM false)
        WHEN 'ALL' THEN p.is_admin IS TRUE OR p.papel IN ('DIRETOR','ADMIN')
        ELSE false END
  );
$$;
REVOKE EXECUTE ON FUNCTION public.calendar_scope_allowed(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.calendar_scope_allowed(text, text) TO service_role;

-- Cria/atualiza o link do usuário logado; p_rotate gera um novo código e invalida o anterior
CREATE OR REPLACE FUNCTION public.save_calendar_sync(p_scope text, p_include_pending boolean DEFAULT true, p_rotate boolean DEFAULT false)
RETURNS public.calendar_sync_tokens
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_me text := public.current_person_id();
  v_row public.calendar_sync_tokens;
  v_new boolean := false;
BEGIN
  IF v_me IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  IF p_scope NOT IN ('SELF','TEAM','ALL') THEN RAISE EXCEPTION 'Alcance inválido'; END IF;
  IF NOT public.calendar_scope_allowed(v_me, p_scope) THEN
    RAISE EXCEPTION 'Você não tem permissão para sincronizar esse alcance';
  END IF;

  SELECT * INTO v_row FROM public.calendar_sync_tokens WHERE person_id = v_me AND scope = p_scope;
  IF NOT FOUND THEN
    INSERT INTO public.calendar_sync_tokens(person_id, scope, include_pending)
    VALUES (v_me, p_scope, coalesce(p_include_pending, true)) RETURNING * INTO v_row;
    v_new := true;
  ELSE
    UPDATE public.calendar_sync_tokens
      SET include_pending = coalesce(p_include_pending, include_pending),
          token = CASE WHEN p_rotate THEN encode(extensions.gen_random_bytes(24), 'hex') ELSE token END,
          access_count = CASE WHEN p_rotate THEN 0 ELSE access_count END,
          last_accessed_at = CASE WHEN p_rotate THEN NULL ELSE last_accessed_at END
      WHERE id = v_row.id RETURNING * INTO v_row;
  END IF;

  IF v_new OR p_rotate THEN
    INSERT INTO public.audit_logs(entidade, entidade_id, acao, actor_id, payload)
    VALUES ('calendar_sync_tokens', v_row.id::text,
      CASE WHEN v_new THEN 'CALENDAR_LINK_CREATED' ELSE 'CALENDAR_LINK_ROTATED' END,
      v_me, jsonb_build_object('scope', p_scope));
  END IF;
  RETURN v_row;
END $$;
REVOKE EXECUTE ON FUNCTION public.save_calendar_sync(text, boolean, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.save_calendar_sync(text, boolean, boolean) TO authenticated, service_role;

-- Leitura do calendário pelo código do link (somente servidor)
CREATE OR REPLACE FUNCTION public.get_calendar_feed(p_token text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  l public.calendar_sync_tokens;
  o public.people;
  v_scope text;
  v_events jsonb;
BEGIN
  IF p_token IS NULL OR p_token !~ '^[0-9a-f]{48}$' THEN RETURN NULL; END IF;
  SELECT * INTO l FROM public.calendar_sync_tokens WHERE token = p_token;
  IF NOT FOUND THEN RETURN NULL; END IF;
  SELECT * INTO o FROM public.people WHERE id = l.person_id;
  IF NOT FOUND OR o.ativo IS FALSE THEN RETURN NULL; END IF;

  -- a permissão é conferida a cada leitura: sem ela, o link mostra só as ausências do dono
  v_scope := CASE WHEN public.calendar_scope_allowed(o.id, l.scope) THEN l.scope ELSE 'SELF' END;

  UPDATE public.calendar_sync_tokens SET access_count = access_count + 1, last_accessed_at = now() WHERE id = l.id;

  WITH RECURSIVE tree AS (
    SELECT o.id AS id
    UNION
    SELECT p.id FROM public.people p JOIN tree t ON p.gestor_id = t.id
  ),
  scoped AS (
    SELECT p.id, p.nome FROM public.people p
    WHERE p.ativo IS DISTINCT FROM false
      AND (p.id = o.id
        OR v_scope = 'ALL'
        OR (v_scope = 'TEAM' AND (p.id IN (SELECT id FROM tree)
            OR (o.papel = 'GERENTE' AND o.sub_time IS NOT NULL AND p.sub_time = o.sub_time))))
  ),
  ev AS (
    SELECT 'req-' || r.id::text AS uid, s.id AS person_id, s.nome, r.tipo, r.inicio, r.fim,
      r.status IN ('PENDENTE','EM_ANALISE_GESTOR','APROVADO_1NIVEL','EM_ANALISE_DIRETOR','INFORMACOES_ADICIONAIS') AS pending,
      r.updated_at
    FROM public.requests r JOIN scoped s ON s.id = r.requester_id
    WHERE r.inicio IS NOT NULL AND r.fim IS NOT NULL AND r.fim >= r.inicio
      AND r.fim >= current_date - 180
      AND (r.status IN ('APROVADO_FINAL','REALIZADO','EM_ANDAMENTO')
        OR (l.include_pending AND r.status IN ('PENDENTE','EM_ANALISE_GESTOR','APROVADO_1NIVEL','EM_ANALISE_DIRETOR','INFORMACOES_ADICIONAIS')))
    UNION ALL
    SELECT 'ml-' || m.id::text, s.id, s.nome, 'LICENCA_MEDICA', m.start_date, m.end_date, false, m.updated_at
    FROM public.medical_leaves m JOIN scoped s ON s.id = m.person_id
    WHERE m.status IN ('ATIVA','ENCERRADA') AND m.end_date >= m.start_date
      AND m.end_date >= current_date - 180
      AND NOT EXISTS (SELECT 1 FROM public.requests r WHERE r.requester_id = m.person_id
        AND r.tipo = 'LICENCA_MEDICA' AND r.inicio = m.start_date
        AND r.status IN ('APROVADO_FINAL','REALIZADO','EM_ANDAMENTO'))
  )
  SELECT coalesce(jsonb_agg(jsonb_build_object('uid', uid, 'person_id', person_id, 'nome', nome, 'tipo', tipo,
    'inicio', inicio, 'fim', fim, 'pending', pending, 'updated_at', updated_at, 'own', person_id = o.id)
    ORDER BY inicio, nome), '[]'::jsonb)
  INTO v_events FROM ev;

  RETURN jsonb_build_object('scope', v_scope, 'owner_name', o.nome, 'events', v_events);
END $$;
REVOKE EXECUTE ON FUNCTION public.get_calendar_feed(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_calendar_feed(text) TO service_role;