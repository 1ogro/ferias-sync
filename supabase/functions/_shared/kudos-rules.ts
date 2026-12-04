// Regras de biscoito compartilhadas entre kudos-send, /biscoito e slack-interactions.
// Sem I/O: testado em kudos-rules_test.ts.

export const MAX_MULTI_RECIPIENTS = 10;

const LEADER_ROLES = ["GESTOR", "GERENTE", "DIRETOR"];

export const isLeaderRole = (papel: string | null | undefined): boolean =>
  LEADER_ROLES.includes(papel ?? "");

export type MultiRecipientError = "max" | "category" | "role";

/**
 * Envio para vários colegas de uma vez:
 * - Trabalho em equipe (teamwork): qualquer colaborador;
 * - Entrega (delivery): apenas liderança;
 * - demais categorias: um colega por envio.
 * Retorna null quando o envio é permitido.
 */
export function multiRecipientError(
  category: string,
  papel: string | null | undefined,
  count: number,
): MultiRecipientError | null {
  if (count <= 1) return null;
  if (count > MAX_MULTI_RECIPIENTS) return "max";
  if (category === "teamwork") return null;
  if (category === "delivery") return isLeaderRole(papel) ? null : "role";
  return "category";
}

export const MULTI_RECIPIENT_MESSAGES: Record<MultiRecipientError, string> = {
  max: `Máximo de ${MAX_MULTI_RECIPIENTS} colegas por envio.`,
  category: "Enviar para vários colegas só é permitido nas categorias Trabalho em equipe 🤝 e Entrega 🚀.",
  role: "Na categoria Entrega 🚀, só a liderança envia para vários colegas. Use Trabalho em equipe 🤝.",
};

export interface ActivePerson {
  id: string;
  nome: string;
  email?: string | null;
  email_pessoal?: string | null;
  slack_user_id?: string | null;
  papel?: string | null;
}

const normEmail = (v: unknown): string => (typeof v === "string" ? v.trim().toLowerCase() : "");
const normName = (v: unknown): string =>
  typeof v === "string"
    ? v.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().replace(/\s+/g, " ").trim()
    : "";

/** Acha o perfil ativo de quem abriu o modal: por ID do Slack, e-mail e, por fim, nome. */
export function findSender(
  people: ActivePerson[],
  slack: { userId?: string | null; email?: string | null; name?: string | null },
): ActivePerson | null {
  if (slack.userId) {
    const hit = people.find((p) => p.slack_user_id === slack.userId);
    if (hit) return hit;
  }
  const email = normEmail(slack.email);
  if (email) {
    const hit = people.find((p) => normEmail(p.email) === email || normEmail(p.email_pessoal) === email);
    if (hit) return hit;
  }
  const name = normName(slack.name);
  if (name) {
    const hits = people.filter((p) => normName(p.nome) === name);
    if (hits.length === 1) return hits[0];
  }
  return null;
}

/**
 * Opções do "Para quem?" no Slack: somente perfis ativos do app, sem o remetente.
 * Recebe a lista já filtrada por ativo=true; membros do Slack sem perfil ativo não entram.
 * O Slack aceita no máximo 100 opções por select.
 */
export function buildRecipientOptions(
  people: ActivePerson[],
  senderPersonId: string | null,
): Array<{ text: { type: "plain_text"; text: string }; value: string }> {
  const seen = new Set<string>();
  return people
    .filter((p) => {
      if (!p.id || !p.nome || p.id === senderPersonId || seen.has(p.id)) return false;
      seen.add(p.id);
      return true;
    })
    .sort((a, b) => a.nome.localeCompare(b.nome, "pt"))
    .slice(0, 100)
    .map((p) => ({ text: { type: "plain_text" as const, text: p.nome.slice(0, 75) }, value: `app:${p.id}` }));
}
