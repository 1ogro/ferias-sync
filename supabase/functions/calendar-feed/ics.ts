// Monta o calendário no padrão iCalendar (RFC 5545) a partir das ausências.

export interface FeedEvent {
  uid: string;
  person_id: string;
  nome: string;
  tipo: string;
  inicio: string; // YYYY-MM-DD
  fim: string; // YYYY-MM-DD (inclusivo)
  pending: boolean;
  updated_at?: string | null;
  own: boolean;
}

export const TIPO_LABEL: Record<string, string> = {
  FERIAS: "Férias",
  DAYOFF: "Day-off",
  LICENCA_MEDICA: "Licença médica",
  LICENCA_MATERNIDADE: "Licença maternidade",
};

export const SCOPE_LABEL: Record<string, string> = {
  SELF: "Minhas ausências",
  TEAM: "Ausências do meu time",
  ALL: "Ausências da empresa",
};

const esc = (s: string) =>
  s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

const compact = (d: string) => d.replaceAll("-", "");

/** Dia seguinte ao informado: o fim de um evento de dia inteiro é exclusivo. */
export function nextDay(d: string): string {
  const [y, m, dd] = d.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, dd + 1)).toISOString().slice(0, 10);
}

const stamp = (iso?: string | null) => {
  const dt = iso ? new Date(iso) : new Date();
  const ok = Number.isNaN(dt.getTime()) ? new Date() : dt;
  return ok.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
};

/** Quebra linhas acima de 75 octetos, como a norma exige. */
export function fold(line: string): string {
  const enc = new TextEncoder();
  if (enc.encode(line).length <= 75) return line;
  const out: string[] = [];
  let cur = "";
  let bytes = 0;
  for (const ch of line) {
    const n = enc.encode(ch).length;
    const limit = out.length === 0 ? 75 : 74; // linhas seguintes começam com um espaço
    if (bytes + n > limit) {
      out.push(cur);
      cur = "";
      bytes = 0;
    }
    cur += ch;
    bytes += n;
  }
  if (cur) out.push(cur);
  return out.join("\r\n ");
}

export function eventSummary(e: FeedEvent): string {
  const label = TIPO_LABEL[e.tipo] ?? e.tipo;
  return `${e.pending ? "[Pendente] " : ""}[${label}] ${e.nome}`;
}

export function buildIcs(events: FeedEvent[], scope: string, ownerName: string): string {
  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Ferias Sync//Ausencias//PT-BR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${esc(`${SCOPE_LABEL[scope] ?? "Ausências"} · ${ownerName}`)}`,
    "X-WR-TIMEZONE:America/Sao_Paulo",
    "REFRESH-INTERVAL;VALUE=DURATION:PT6H",
    "X-PUBLISHED-TTL:PT6H",
  ];
  for (const e of events) {
    const label = TIPO_LABEL[e.tipo] ?? e.tipo;
    lines.push(
      "BEGIN:VEVENT",
      `UID:${e.uid}@ferias-sync`,
      `DTSTAMP:${stamp(e.updated_at)}`,
      `LAST-MODIFIED:${stamp(e.updated_at)}`,
      `DTSTART;VALUE=DATE:${compact(e.inicio)}`,
      `DTEND;VALUE=DATE:${compact(nextDay(e.fim))}`,
      `SUMMARY:${esc(eventSummary(e))}`,
      `DESCRIPTION:${esc(`${label} de ${e.nome}. Situação: ${e.pending ? "aguardando aprovação" : "aprovada"}.`)}`,
      `STATUS:${e.pending ? "TENTATIVE" : "CONFIRMED"}`,
      // só as próprias ausências ocupam a agenda de quem assina
      `TRANSP:${e.own ? "OPAQUE" : "TRANSPARENT"}`,
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.map(fold).join("\r\n") + "\r\n";
}
