// Rascunho do envio de biscoitos em lote, guardado no navegador por pessoa.
// Sobrevive a recarregamentos, quedas de conexão e fechamento do formulário.
export type DraftCategory = "teamwork" | "innovation" | "delivery" | "leadership" | "customer";
export type DraftRow = { key: string; to_person_ids: string[]; category: DraftCategory; message: string; post_to_channel: "#time" | null };
export type BatchDraft = { rows: DraftRow[]; savedAt: string };

const CATEGORIES: DraftCategory[] = ["teamwork", "innovation", "delivery", "leadership", "customer"];
const MULTI: DraftCategory[] = ["teamwork", "delivery"];
export const MAX_ROWS = 20;
const key = (personId: string) => `biscoito-batch-draft:${personId}`;

export const rowHasContent = (row: DraftRow) => row.to_person_ids.length > 0 || row.message.trim().length > 0;
export const draftHasContent = (rows: DraftRow[]) => rows.some(rowHasContent);

function sanitizeRow(raw: any): DraftRow | null {
  if (!raw || typeof raw !== "object") return null;
  const category: DraftCategory = CATEGORIES.includes(raw.category) ? raw.category : "teamwork";
  const ids: string[] = Array.isArray(raw.to_person_ids) ? raw.to_person_ids.filter((id: unknown) => typeof id === "string") : [];
  return {
    key: typeof raw.key === "string" && raw.key ? raw.key : crypto.randomUUID(),
    category,
    to_person_ids: Array.from(new Set(ids)).slice(0, MULTI.includes(category) ? 10 : 1),
    message: typeof raw.message === "string" ? raw.message.slice(0, 500) : "",
    post_to_channel: raw.post_to_channel === "#time" ? "#time" : null,
  };
}

export function loadDraft(personId: string): BatchDraft | null {
  try {
    const stored = localStorage.getItem(key(personId));
    if (!stored) return null;
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed?.rows)) return null;
    const rows = parsed.rows.map(sanitizeRow).filter(Boolean).slice(0, MAX_ROWS) as DraftRow[];
    if (!draftHasContent(rows)) return null;
    return { rows, savedAt: typeof parsed.savedAt === "string" ? parsed.savedAt : new Date().toISOString() };
  } catch {
    return null;
  }
}

/** Salva o rascunho; sem conteúdo, apaga. Devolve o horário salvo, null se apagou, ou false se o navegador recusou. */
export function saveDraft(personId: string, rows: DraftRow[]): string | null | false {
  try {
    if (!draftHasContent(rows)) {
      localStorage.removeItem(key(personId));
      return null;
    }
    const savedAt = new Date().toISOString();
    localStorage.setItem(key(personId), JSON.stringify({ rows, savedAt }));
    return savedAt;
  } catch {
    return false;
  }
}

export function clearDraft(personId: string) {
  try { localStorage.removeItem(key(personId)); } catch { /* sem armazenamento disponível */ }
}
