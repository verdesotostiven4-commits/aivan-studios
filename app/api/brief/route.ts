import { parseAnswers, toLead, version } from "@/lib/first-contact";
import { NextRequest, NextResponse } from "next/server";
import { getSupabaseTarget, isPreview } from "@/lib/supabase-target";

const LIMIT_BYTES = 25_000;

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function reply(message: string, status: number) {
  return NextResponse.json({ ok: false, message }, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  // Reject cross-site POSTs without blocking same-origin requests on the
  // primary domain or Vercel previews.
  if (origin) {
    let sameOrigin = false;
    try { sameOrigin = new URL(origin).host === request.nextUrl.host; } catch { /* invalid Origin */ }
    if (!sameOrigin) return reply("Solicitud no autorizada.", 403);
  }
  const length = Number(request.headers.get("content-length") || 0);
  if (length > LIMIT_BYTES) return reply("Solicitud demasiado grande.", 413);

  try {
    const raw = await request.text();
    if (new TextEncoder().encode(raw).length > LIMIT_BYTES) return reply("Solicitud demasiado grande.", 413);
    const payload: unknown = JSON.parse(raw);
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) return reply("Revisa los datos del brief.", 400);
    // A separate, affirmative acknowledgement is required for new briefs.
    if ((payload as Record<string, unknown>).privacyAccepted !== true) {
      return reply("Confirma que leíste el aviso de privacidad para enviar tu solicitud.", 400);
    }

    const fields = payload as Record<string, unknown>;
    let body = raw;
    // Older tabs may still submit the original brief during a rollout.
    if (fields.version !== undefined) {
      if (fields.version !== version || fields.companyWebsite !== "") return reply("Revisa los datos e intenta nuevamente.", 400);
      const answers = parseAnswers(fields);
      if (!answers) return reply("Revisa las respuestas y tu número de contacto.", 400);
      const lead = toLead(answers);
      if (lead.challenge.length > 900 || lead.goal.length > 900) return reply("Acorta las respuestas e intenta de nuevo.", 400);
      body = JSON.stringify({ ...lead, utm: fields.utm });
    }

    const target = getSupabaseTarget();
    const jwt = process.env.SUPABASE_BRIEF_ANON_KEY;
    if (!jwt || !target || (process.env.VERCEL_ENV === "preview" && !isPreview())) {
      return reply("El formulario aún no está conectado en esta versión. No se enviaron datos.", 503);
    }
    const upstream = await fetch(`${target.url}/functions/v1/submit-brief`, {
      redirect: "error",
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json", Authorization: `Bearer ${jwt}`, apikey: target.key },
      body,
      cache: "no-store",
      signal: AbortSignal.timeout(14_000),
    });

    const result: unknown = await upstream.json().catch(() => ({}));
    const data = result && typeof result === "object" ? result as Record<string, unknown> : {};
    if (!upstream.ok || data.ok !== true) {
      const message = typeof data.message === "string" ? data.message.slice(0, 220) : "No pudimos recibir el brief. Inténtalo nuevamente.";
      return reply(message, upstream.status >= 400 && upstream.status < 600 ? upstream.status : 502);
    }
    if (data.duplicate === true) {
      return reply("Recibimos una solicitud reciente con ese contacto. No se guardó otra copia. Si cambiaste algo, espera 90 segundos antes de reenviarla.", 409);
    }
    if (fields.version === version && !data.id) {
      return reply("No pudimos confirmar el registro. Conservamos tus respuestas en esta página.", 502);
    }
    return NextResponse.json({ ok: true }, { status: 200, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof SyntaxError) return reply("Revisa los datos del brief.", 400);
    if (error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError")) {
      return reply("El envío está tardando demasiado. Intenta otra vez en unos segundos.", 504);
    }
    console.error("AIVAN Brief: upstream connection failed", error instanceof Error ? error.name : "UnknownError");
    return reply("No pudimos conectar con el equipo de AIVAN. Intenta nuevamente.", 502);
  }
}
