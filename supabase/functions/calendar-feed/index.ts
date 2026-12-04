// Calendário por assinatura (iCalendar): devolve as ausências do link informado.
// O link é pessoal; o alcance (só eu, meu time, empresa) é conferido no banco a cada leitura.
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { buildIcs, type FeedEvent } from "./ics.ts";

const text = (body: string, status: number) =>
  new Response(body, { status, headers: { ...corsHeaders, "Content-Type": "text/plain; charset=utf-8" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "GET" && req.method !== "HEAD") return text("Método não permitido", 405);

  const params = new URL(req.url).searchParams;
  const token = params.get("token") ?? "";
  if (!/^[0-9a-f]{48}$/.test(token)) return text("Link inválido", 400);

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data, error } = await admin.rpc("get_calendar_feed", { p_token: token });
  if (error) {
    console.error("calendar-feed", error.message);
    return text("Não foi possível gerar o calendário", 500);
  }
  if (!data) return text("Link inválido ou desativado", 404);

  const feed = data as { scope: string; owner_name: string; events: FeedEvent[] };
  const ics = buildIcs(feed.events ?? [], feed.scope, feed.owner_name);
  return new Response(req.method === "HEAD" ? null : ics, {
    status: 200,
    headers: {
      ...corsHeaders,
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `${params.get("download") === "1" ? "attachment" : "inline"}; filename="ausencias.ics"`,
      "Cache-Control": "private, max-age=900",
    },
  });
});
