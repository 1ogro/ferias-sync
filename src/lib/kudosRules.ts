// Espelha supabase/functions/_shared/kudos-rules.ts (o servidor é quem valida de fato).
export const MAX_MULTI_RECIPIENTS = 10;

const LEADER_ROLES = ["GESTOR", "GERENTE", "DIRETOR"];

/** Trabalho em equipe: todos enviam para vários colegas; Entrega: só a liderança. */
export function canSendToMultiple(category: string, papel?: string | null): boolean {
  if (category === "teamwork") return true;
  if (category === "delivery") return LEADER_ROLES.includes(papel ?? "");
  return false;
}
