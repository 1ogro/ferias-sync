import { assert, assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { buildIcs, eventSummary, fold, nextDay, type FeedEvent } from "./ics.ts";

const base: FeedEvent = {
  uid: "req-1", person_id: "p1", nome: "Raul Queiroz", tipo: "FERIAS",
  inicio: "2026-12-28", fim: "2026-12-31", pending: false, updated_at: "2026-12-01T10:00:00Z", own: true,
};

Deno.test("aprovada sai confirmada e com título limpo", () => {
  assertEquals(eventSummary(base), "[Férias] Raul Queiroz");
  const ics = buildIcs([base], "SELF", "Raul Queiroz");
  assert(ics.includes("STATUS:CONFIRMED"));
  assert(ics.includes("UID:req-1@ferias-sync"));
});

Deno.test("pendente sai provisória e com prefixo [Pendente]", () => {
  const e = { ...base, pending: true };
  assertEquals(eventSummary(e), "[Pendente] [Férias] Raul Queiroz");
  assert(buildIcs([e], "SELF", "Raul").includes("STATUS:TENTATIVE"));
});

Deno.test("evento de dia inteiro termina no dia seguinte ao último dia, inclusive na virada do ano", () => {
  assertEquals(nextDay("2026-12-31"), "2027-01-01");
  const ics = buildIcs([base], "SELF", "Raul");
  assert(ics.includes("DTSTART;VALUE=DATE:20261228"));
  assert(ics.includes("DTEND;VALUE=DATE:20270101"));
});

Deno.test("ausência de outra pessoa não ocupa a agenda de quem assina", () => {
  assert(buildIcs([{ ...base, own: false }], "TEAM", "Raul").includes("TRANSP:TRANSPARENT"));
  assert(buildIcs([base], "TEAM", "Raul").includes("TRANSP:OPAQUE"));
});

Deno.test("linhas respeitam 75 octetos e usam CRLF", () => {
  const ics = buildIcs([{ ...base, nome: "Maria, José; Conceição ".repeat(8) }], "ALL", "Raul");
  const enc = new TextEncoder();
  for (const l of ics.split("\r\n")) assert(enc.encode(l).length <= 75, l);
  assert(!/[^\r]\n/.test(ics));
  assert(ics.includes("\\,") && ics.includes("\\;"));
  assertEquals(fold("curta"), "curta");
});
