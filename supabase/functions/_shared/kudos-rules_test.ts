import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { buildRecipientOptions, findSender, multiRecipientError } from "./kudos-rules.ts";

Deno.test("Trabalho em equipe: qualquer colaborador envia para vários colegas", () => {
  assertEquals(multiRecipientError("teamwork", "COLABORADOR", 5), null);
  assertEquals(multiRecipientError("teamwork", null, 10), null);
});

Deno.test("limite de 10 colegas por envio", () => {
  assertEquals(multiRecipientError("teamwork", "COLABORADOR", 11), "max");
  assertEquals(multiRecipientError("delivery", "DIRETOR", 11), "max");
});

Deno.test("Entrega: vários colegas só para a liderança", () => {
  assertEquals(multiRecipientError("delivery", "COLABORADOR", 2), "role");
  for (const papel of ["GESTOR", "GERENTE", "DIRETOR"]) {
    assertEquals(multiRecipientError("delivery", papel, 2), null);
  }
});

Deno.test("demais categorias: um colega por envio", () => {
  assertEquals(multiRecipientError("innovation", "DIRETOR", 2), "category");
  assertEquals(multiRecipientError("innovation", "COLABORADOR", 1), null);
});

Deno.test("lista do Slack traz só perfis do app, sem o remetente", () => {
  const people = [
    { id: "p2", nome: "Érica", slack_user_id: "U2" },
    { id: "p1", nome: "Bruno", email: "bruno@x.com" },
    { id: "p3", nome: "Carla" },
  ];
  const sender = findSender(people, { userId: "U9", email: " Bruno@X.com " });
  assertEquals(sender?.id, "p1");
  assertEquals(
    buildRecipientOptions(people, sender?.id ?? null).map((o) => o.value),
    ["app:p3", "app:p2"],
  );
});
