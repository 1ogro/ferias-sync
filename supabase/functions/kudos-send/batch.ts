import { z } from "npm:zod@3.25.76";

export const MAX_BATCH_MESSAGES = 20;
export const batchSchema = z.object({
  items: z.array(z.object({
    to_person_ids: z.array(z.string().min(1)).min(1).max(10),
    category: z.enum(["teamwork", "innovation", "delivery", "leadership", "customer"]),
    message: z.string().trim().min(1).max(500),
    post_to_channel: z.enum(["#time"]).nullable().optional(),
  })).min(1).max(MAX_BATCH_MESSAGES),
});

export function canSendBatch(papel: string | null | undefined, isAdmin: boolean): boolean {
  return isAdmin || ["GESTOR", "GERENTE", "DIRETOR"].includes(papel ?? "");
}

// Ordered execution prevents duplicate rows in the same batch racing each other.
// A failed message never prevents the remaining messages from being processed.
export async function processBatch<T, R>(items: T[], send: (item: T) => Promise<R>) {
  const results: Array<{ index: number; data?: R; error?: string }> = [];
  for (const [index, item] of items.entries()) {
    try {
      results.push({ index, data: await send(item) });
    } catch (error) {
      results.push({ index, error: error instanceof Error ? error.message : "Falha ao enviar biscoito." });
    }
  }
  return results;
}