import { NextRequest, NextResponse } from "next/server";
import { getSupabaseTarget, isPreview } from "@/lib/supabase-target";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const cookie = "__Host-aivan-panel";
const options = { secure: true, httpOnly: true, sameSite: "strict" as const, path: "/" };
const reply = (body: object, status = 200) => NextResponse.json(body, {
  status, headers: { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" },
});
const denied = (code: number) => reply({ok:false},code);

export async function POST(req: NextRequest) {
  if (req.headers.get("origin") !== req.nextUrl.origin || req.headers.get("x-aivan-panel") !== "1") return denied(403);
  if (!req.headers.get("content-type")?.startsWith("application/json")) return denied(415);
  if (Number(req.headers.get("content-length")) > 12000) return denied(413);
  try {
    const raw = await req.text();
    if (raw.length > 12000) return denied(413);
    const input = JSON.parse(raw);
    const op = input?.op;
    if (!["open","close","list","notes","add","status"].includes(op)) return denied(400);
    if (op === "open" && (typeof input.pin !== "string" || !/^[0-9]{4}$/.test(input.pin))) return denied(401);
    const token = op === "open" ? input.access : req.cookies.get(cookie)?.value;
    if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token)) return denied(401);
    const target = getSupabaseTarget();
    const jwt = process.env.SUPABASE_BRIEF_ANON_KEY;
    if (!target || !jwt || (process.env.VERCEL_ENV === "preview" && !isPreview())) return denied(503);

    const upstream = await fetch(`${target.url}/functions/v1/panel-equipo`, {
      method: "POST", redirect: "error", cache: "no-store",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${jwt}`, apikey: target.key },
      body: JSON.stringify({op, token, ...(op === "open" ? {pin:input.pin} : {}), id: input.id, note: input.note, status: input.status}),
      signal: AbortSignal.timeout(12000),
    });
    if (upstream.status === 429) {
      const limited = denied(429);
      limited.headers.set("Retry-After","900");
      return limited;
    }
    if (!upstream.ok) return denied([400,401,403,404,503].includes(upstream.status) ? upstream.status : 502);
    const result = await upstream.json();
    if (result?.ok !== true) return denied(502);
    if (op === "open") {
      if (typeof result.session !== "string" || !/^[a-f0-9]{64}$/.test(result.session)) return denied(502);
      const response = reply({ok:true});
      response.cookies.set(cookie, result.session, {...options,maxAge:604800});
      return response;
    }
    if (op === "close") {
      const response = reply({ok:true});
      response.cookies.set(cookie, "", {...options,maxAge:0});
      return response;
    }
    return reply({ok:true, leads:result.leads, notes:result.notes, note:result.note, lead:result.lead});
  } catch (error) {
    return denied(error instanceof SyntaxError ? 400 : 502);
  }
}
