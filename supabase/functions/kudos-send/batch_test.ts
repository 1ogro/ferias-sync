import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { batchSchema, canSendBatch, processBatch } from "./batch.ts";

const item = { to_person_ids: ["p1", "p2"], category: "teamwork" as const, message: "Obrigado!", post_to_channel: "#time" as const };
Deno.test("lote permite 20 mensagens e rejeita 21", () => {
  assertEquals(batchSchema.safeParse({ items: Array(20).fill(item) }).success, true);
  assertEquals(batchSchema.safeParse({ items: Array(21).fill(item) }).success, false);
});
Deno.test("liderança e admin podem enviar lote; colaborador comum não", () => {
  for (const role of ["GESTOR", "GERENTE", "DIRETOR"]) assertEquals(canSendBatch(role, false), true);
  assertEquals(canSendBatch("COLABORADOR", true), true);
  assertEquals(canSendBatch("COLABORADOR", false), false);
});
Deno.test("cada mensagem mantém texto, categoria, vários colegas e canal próprios", () => {
  const second = { ...item, category: "delivery" as const, message: "Entrega excelente", post_to_channel: null };
  const parsed = batchSchema.parse({ items: [item, second] });
  assertEquals(parsed.items, [item, second]);
});
Deno.test("lote rejeita mensagem vazia e destinatários acima de dez", () => {
  assertEquals(batchSchema.safeParse({ items: [{ ...item, message: "  " }] }).success, false);
  assertEquals(batchSchema.safeParse({ items: [{ ...item, to_person_ids: Array(11).fill("p") }] }).success, false);
});
Deno.test("falha de uma mensagem não impede as demais", async () => {
  const sent: number[] = [];
  const results = await processBatch([1, 2, 3], async (value) => {
    if (value === 2) throw new Error("Destinatário inativo");
    sent.push(value);
    return value;
  });
  assertEquals(sent, [1, 3]);
  assertEquals(results, [{ index: 0, data: 1 }, { index: 1, error: "Destinatário inativo" }, { index: 2, data: 3 }]);
});