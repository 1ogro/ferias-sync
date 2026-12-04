import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type CalendarScope = "SELF" | "TEAM" | "ALL";

export interface CalendarSyncLink {
  id: string;
  scope: CalendarScope;
  include_pending: boolean;
  token: string;
  last_accessed_at: string | null;
  access_count: number;
}

const COLS = "id, scope, include_pending, token, last_accessed_at, access_count";

/** Alcances que a pessoa pode sincronizar; o banco confere de novo a cada leitura do calendário. */
export function allowedCalendarScopes(person?: { papel?: string | null; is_admin?: boolean | null } | null): CalendarScope[] {
  if (!person) return ["SELF"];
  const papel = person.papel ?? "";
  const scopes: CalendarScope[] = ["SELF"];
  if (person.is_admin || ["GESTOR", "GERENTE", "DIRETOR", "ADMIN"].includes(papel)) scopes.push("TEAM");
  if (person.is_admin || ["DIRETOR", "ADMIN"].includes(papel)) scopes.push("ALL");
  return scopes;
}

export function calendarFeedUrl(token: string) {
  return `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/calendar-feed?token=${token}`;
}

export function useCalendarSyncLinks(personId?: string, enabled = true) {
  return useQuery({
    queryKey: ["calendar-sync", personId],
    enabled: !!personId && enabled,
    queryFn: async (): Promise<CalendarSyncLink[]> => {
      const { data, error } = await supabase.from("calendar_sync_tokens").select(COLS).eq("person_id", personId!);
      if (error) throw error;
      return (data ?? []) as CalendarSyncLink[];
    },
  });
}

export function useCalendarSyncMutations(personId?: string) {
  const qc = useQueryClient();
  const onSuccess = () => qc.invalidateQueries({ queryKey: ["calendar-sync", personId] });

  const create = useMutation({
    mutationFn: async (v: { scope: CalendarScope; includePending: boolean }) => {
      const { error } = await supabase
        .from("calendar_sync_tokens")
        .insert({ person_id: personId!, scope: v.scope, include_pending: v.includePending });
      if (error) throw error;
    },
    onSuccess,
  });

  const setIncludePending = useMutation({
    mutationFn: async (v: { id: string; includePending: boolean }) => {
      const { error } = await supabase.from("calendar_sync_tokens").update({ include_pending: v.includePending }).eq("id", v.id);
      if (error) throw error;
    },
    onSuccess,
  });

  // O novo código é sempre gerado pelo banco; o valor enviado só sinaliza a troca.
  const rotate = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("calendar_sync_tokens").update({ token: crypto.randomUUID() }).eq("id", id);
      if (error) throw error;
    },
    onSuccess,
  });

  return { create, setIncludePending, rotate };
}
