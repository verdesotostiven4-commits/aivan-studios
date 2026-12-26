// Only the Next.js server forwards a session, never a browser-facing service key.
import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const statuses = new Set(["nuevo","revision","contactado","reunion","propuesta","cliente","cerrado","descartado"]);
const hash = async (s: string) => {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(bytes), x => x.toString(16).padStart(2, "0")).join("");
};
const response = (data: object, status=200) => Response.json(data, {status, headers:{"Cache-Control":"private, no-store"}});
const reject = () => response({ok:false},401);

Deno.serve(async req => {
  if (req.method !== "POST" || req.headers.has("origin")) return response({ok:false},403);
  if (Number(req.headers.get("content-length")) > 12000) return response({ok:false},413);
  try {
    const raw = await req.text();
    if (raw.length > 12000) return response({ok:false},413);
    const {op, token, id, status, note} = JSON.parse(raw);
    if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token)) return reject();
    const db = createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      {auth:{persistSession:false, autoRefreshToken:false}});
    const now = new Date().toISOString();
    const digest = await hash(token);
    if (op === "open") {
      const {data:link,error} = await db.from("panel_links").select("id").eq("digest",digest).is("revoked_at",null).maybeSingle();
      if (error) throw error;
      if (!link) return reject();
      const session = Array.from(crypto.getRandomValues(new Uint8Array(32)), x => x.toString(16).padStart(2, "0")).join("");
      await db.from("panel_sessions").delete().lt("expires_at",now);
      const {error:write} = await db.from("panel_sessions").insert({
        digest: await hash(session),link_id:link.id,expires_at:new Date(Date.now()+604800000).toISOString()
      });
      if (write) throw write;
      return response({ok:true,session});
    }
    if (op === "close") {
      const {error} = await db.from("panel_sessions").delete().eq("digest",digest);
      if (error) throw error;
      return response({ok:true});
    }
    const {data:session,error} = await db.from("panel_sessions")
      .select("link_id,panel_links!inner(id)").eq("digest",digest).gt("expires_at",now)
      .is("panel_links.revoked_at",null).maybeSingle();
    if (error) throw error;
    if (!session) return reject();

    if (op === "list") {
      const {data,error} = await db.from("leads")
        .select("id,business_name,industry,product_focus,goal,challenge,service,budget,networks,contact_name,email,phone,city,website,status,last_contacted_at,created_at,updated_at")
        .order("created_at",{ascending:false}).limit(200);
      if (error) throw error;
      return response({ok:true,leads:data});
    }
    if (typeof id!=="string" || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id)) return response({ok:false},400);
    if (op==="status" && statuses.has(status)) {
      const {data,error} = await db.from("leads").update({status}).eq("id",id).select("id,status,last_contacted_at,updated_at").maybeSingle();
      if (error) throw error;
      return data ? response({ok:true,lead:data}) : response({ok:false},404);
    }
    if (op==="add" && typeof note==="string" && note.trim().length && note.length<=1200) {
      const {data,error} = await db.from("lead_notes").insert({lead_id:id,body:note.trim(),author_email:"Equipo AIVAN"})
        .select("id,lead_id,body,author_email,created_at").single();
      if (error) throw error;
      return response({ok:true,note:data});
    }
    if (op==="notes") {
      const {data,error} = await db.from("lead_notes").select("id,lead_id,body,author_email,created_at")
        .eq("lead_id",id).order("created_at",{ascending:false}).limit(200);
      if (error) throw error;
      return response({ok:true,notes:data});
    }
    return response({ok:false},400);
  } catch {
    return response({ok:false},500);
  }
});
