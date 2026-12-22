// kudos-send — registra um shout-out entre colegas, soma pontos e opcionalmente posta no canal Slack.
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient, type SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";
import { findRecentDuplicate, DEDUP_WINDOW_SECONDS, type KudoLike } from "./lib.ts";
import { multiRecipientError, MULTI_RECIPIENT_MESSAGES, MAX_MULTI_RECIPIENTS } from "../_shared/kudos-rules.ts";
import { batchSchema, canSendBatch, processBatch } from "./batch.ts";

const SLACK_BOT_TOKEN = Deno.env.get("SLACK_BOT_TOKEN")!;
const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const VALID_CATEGORIES = ["teamwork", "innovation", "delivery", "leadership", "customer"];

const CATEGORY_LABEL: Record<string, string> = {
  teamwork: "🤝 Trabalho em equipe",
  innovation: "💡 Inovação",
  delivery: "🚀 Entrega",
  leadership: "🏆 Liderança",
  customer: "❤️ Foco no cliente",
};

async function postToChannel(channel: string, fromName: string, toName: string, category: string, message: string) {
  const text = `${CATEGORY_LABEL[category] || "🎉"} *${fromName}* deu um biscoito para *${toName}*\n> ${message}`;
  const res = await fetch("https://slack.com/api/chat.postMessage", {
    method: "POST",
    headers: { Authorization: `Bearer ${SLACK_BOT_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ channel, text }),
  });
  const data = await res.json();
  if (!data.ok) console.warn("[kudos chat.postMessage]", data);
  return data;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization") || "";
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData, error: userErr } = await userClient.auth.getUser();
    if (userErr || !userData.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: prof } = await userClient
      .from("profiles").select("person_id").eq("user_id", userData.user.id).maybeSingle();
    if (!prof?.person_id) {
      return new Response(JSON.stringify({ error: "No linked person" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const fromPersonId = prof.person_id as string;

    const body = await req.json().catch(() => ({}));
    const { data: from } = await userClient.from("people").select("nome, papel, ativo").eq("id", fromPersonId).maybeSingle();
    if (!from?.ativo) {
      return new Response(JSON.stringify({ error: "Somente perfis ativos podem enviar biscoitos." }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    const admin = createClient(supabaseUrl, supabaseServiceKey);
    if (body && Object.prototype.hasOwnProperty.call(body, "items")) {
      const { data: isAdmin, error: roleError } = await userClient.rpc("has_role", { _user_id: userData.user.id, _role: "admin" });
      if (roleError || !canSendBatch(from.papel, isAdmin === true)) {
        return new Response(JSON.stringify({ error: "Envio em lote disponível somente para liderança e admin." }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      const parsed = batchSchema.safeParse(body);
      if (!parsed.success) {
        return new Response(JSON.stringify({ error: "Revise o lote: até 20 mensagens, com 1 a 500 caracteres e até 10 destinatários por mensagem.", fields: parsed.error.flatten() }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      const results = await processBatch(parsed.data.items, async (item) => {
        if (item.to_person_ids.includes(fromPersonId)) throw new Error("Você não pode enviar um biscoito para si mesmo.");
        const response = await sendSingle(admin, fromPersonId, item, isAdmin === true ? { ...from, papel: "DIRETOR" } : from);
        const data = await response.json();
        if (!response.ok || data.error) throw new Error(data.error || "Falha ao enviar biscoito.");
        return data;
      });
      return new Response(JSON.stringify({ ok: true, results }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    return await sendSingle(admin, fromPersonId, body, from);
  } catch (err: any) {
    console.error("kudos-send error:", err);
    return new Response(JSON.stringify({ error: "Falha ao enviar biscoito. Tente novamente." }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});

async function sendSingle(admin: SupabaseClient<any>, fromPersonId: string, body: any, from: { nome: string; papel: string | null }) {
    const { to_person_id, to_person_ids, message, category = "teamwork", post_to_channel } = body || {};

    // Normaliza destinatários (aceita string única ou array)
    let recipients: string[] = [];
    if (Array.isArray(to_person_ids)) recipients = to_person_ids.filter((x: any) => typeof x === "string");
    else if (typeof to_person_id === "string") recipients = [to_person_id];
    recipients = Array.from(new Set(recipients.filter((id) => id && id !== fromPersonId)));

    if (recipients.length === 0) {
      return new Response(JSON.stringify({ error: "to_person_id(s) required" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    if (recipients.length > MAX_MULTI_RECIPIENTS) {
      return new Response(JSON.stringify({ error: MULTI_RECIPIENT_MESSAGES.max }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    if (!message || typeof message !== "string" || message.length < 1 || message.length > 500) {
      return new Response(JSON.stringify({ error: "message must be 1-500 chars" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    if (!VALID_CATEGORIES.includes(category)) {
      return new Response(JSON.stringify({ error: "invalid category" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Vários destinatários: Trabalho em equipe para todos; Entrega só para a liderança
    const multiError = multiRecipientError(category, from?.papel, recipients.length);
    if (multiError) {
      return new Response(JSON.stringify({ error: MULTI_RECIPIENT_MESSAGES[multiError] }), { status: multiError === "role" ? 403 : 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Valida destinatários ativos
    const { data: activeRows } = await admin.from("people").select("id, nome, ativo").in("id", recipients);
    const activeMap = new Map<string, { id: string; nome: string }>();
    for (const r of (activeRows || []) as Array<{ id: string; nome: string; ativo: boolean }>) {
      if (r.ativo) activeMap.set(r.id, { id: r.id, nome: r.nome });
    }
    const validRecipients = recipients.filter((id) => activeMap.has(id));
    if (validRecipients.length !== recipients.length) {
      return new Response(JSON.stringify({ error: "Um ou mais destinatários não existem ou estão inativos. Revise esta mensagem." }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    if (validRecipients.length === 0) {
      return new Response(JSON.stringify({ error: "Recipients not found or inactive" }), { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const channelToPost = (typeof post_to_channel === "string" && post_to_channel.trim()) ? post_to_channel.trim() : null;
    const trimmedMessage = message.trim();

    // Fetch recent kudos from this sender within the dedup window (one query for all recipients)
    const sinceIso = new Date(Date.now() - DEDUP_WINDOW_SECONDS * 1000).toISOString();
    const { data: recentRows } = await admin
      .from("kudos")
      .select("id, from_person_id, to_person_id, message, category, created_at")
      .eq("from_person_id", fromPersonId)
      .in("to_person_id", validRecipients)
      .gte("created_at", sinceIso);
    const recent: KudoLike[] = (recentRows || []) as any;

    const insertedKudos: any[] = [];
    const dedupedKudos: any[] = [];
    const dedupedRecipients: string[] = [];
    for (const to_person_id of validRecipients) {
      const dup = findRecentDuplicate(
        { from_person_id: fromPersonId, to_person_id, message: trimmedMessage, category },
        recent,
      );
      if (dup) {
        console.log("[kudos-send] deduped", { from: fromPersonId, to: to_person_id, existing: dup.id });
        dedupedKudos.push(dup);
        dedupedRecipients.push(to_person_id);
        continue;
      }
      const { data: kudo, error: insErr } = await admin.from("kudos").insert({
        from_person_id: fromPersonId,
        to_person_id,
        message: trimmedMessage,
        category,
        slack_channel_posted: channelToPost,
      }).select().single();
      if (insErr || !kudo) {
        console.error("[kudos-send] insert failed for", to_person_id, insErr);
        continue;
      }
      insertedKudos.push(kudo);
      await admin.rpc("award_points", { p_person_id: to_person_id, p_points: 10, p_reason: "kudo_received", p_source_id: kudo.id });
      await admin.rpc("award_points", { p_person_id: fromPersonId, p_points: 2, p_reason: "kudo_given", p_source_id: kudo.id });
    }

    const failedRecipients = validRecipients.filter((id) => !insertedKudos.some((k) => k.to_person_id === id) && !dedupedRecipients.includes(id));
    if (insertedKudos.length === 0 && dedupedKudos.length === 0) {
      return new Response(JSON.stringify({ error: "insert failed" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // If everything was deduped, short-circuit — no channel post, no notifications.
    if (insertedKudos.length === 0) {
      return new Response(JSON.stringify({
        ok: true,
        deduped: true,
        kudos: dedupedKudos,
        count: 0,
        deduped_count: dedupedKudos.length,
        failed_recipients: failedRecipients,
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }


    let channelError: string | undefined;
    if (channelToPost) {
      try {
      const postedRecipients = insertedKudos
        .map((k) => k.to_person_id as string)
        .filter((id) => id);
      const names = postedRecipients.map((id) => activeMap.get(id)?.nome).filter(Boolean) as string[];
      if (names.length === 1) {
        const posted = await postToChannel(channelToPost, from?.nome || "Alguém", names[0], category, trimmedMessage);
        if (!posted.ok) channelError = "Biscoito registrado, mas não publicado no #time.";
      } else if (names.length > 1) {
        const label = CATEGORY_LABEL[category] || "🎉";
        const listed = names.map((n) => `*${n}*`).join(", ");
        const text = `${label} *${from?.nome || "Alguém"}* deu um biscoito para ${listed}\n> ${trimmedMessage}`;
        const posted = await fetch("https://slack.com/api/chat.postMessage", {
          method: "POST",
          headers: { Authorization: `Bearer ${SLACK_BOT_TOKEN}`, "Content-Type": "application/json" },
          body: JSON.stringify({ channel: channelToPost, text }),
        });
        const postedData = await posted.json();
        if (!postedData.ok) channelError = "Biscoito registrado, mas não publicado no #time.";
      }
      } catch (error) {
        console.warn("[kudos channel post]", error);
        channelError = "Biscoito registrado, mas não publicado no #time.";
      }
    }

    // Fire-and-forget: uma única invocação agrupada evita DMs duplicadas
    if (insertedKudos.length > 0) {
      const ids = insertedKudos.map((k) => k.id);
      const payload = ids.length === 1 ? { kudo_id: ids[0] } : { kudo_ids: ids };
      const notification = admin.functions.invoke("kudos-notify-managers", { body: payload })
        .catch((e: any) => console.error("[kudos-send] notify invoke failed", e?.message));
      (globalThis as any).EdgeRuntime?.waitUntil(notification);
    }

    return new Response(JSON.stringify({
      ok: true,
      kudos: insertedKudos,
      count: insertedKudos.length,
      deduped_count: dedupedKudos.length,
      failed_recipients: failedRecipients,
      channel_error: channelError,
      deduped: dedupedKudos.length > 0 && insertedKudos.length === 0,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
}
