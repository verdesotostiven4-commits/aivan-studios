import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseTarget } from "./supabase-target";

let client: SupabaseClient<any, "public", any> | null = null;

export function getBrowserSupabase(): SupabaseClient<any, "public", any> | null {
  if (client) return client;

  const target = getSupabaseTarget();
  if (!target) return null;

  client = createClient<any>(target.url, target.key, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });

  return client;
}
