// Both the form and the admin panel must use the same project. A Vercel
// preview must never fall back to credentials inherited from production.
const original = "https://nfwteklhqnkzlqnnhtem.supabase.co";

export function isPreview() {
  return process.env.NEXT_PUBLIC_VERCEL_ENV === "preview" ||
    process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_REF === "aivan/prueba-supabase";
}

function projectUrl(value?: string) {
  const url = value?.trim().replace(/\/$/, "").toLowerCase() ?? "";
  return /^https:\/\/[a-z0-9]{20}\.supabase\.co$/.test(url) ? url : "";
}

export function getSupabaseTarget() {
  const live = projectUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
  if (isPreview()) {
    const url = projectUrl(process.env.NEXT_PUBLIC_SUPABASE_PREVIEW_URL);
    const key = process.env.NEXT_PUBLIC_SUPABASE_PREVIEW_PUBLISHABLE_KEY?.trim();
    if (!url || !key || url === original || url === live) return null;
    return {url, key};
  }
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  return live && key ? {url: live, key} : null;
}

export function panelReturnUrl(origin: string) {
  return isPreview() ? new URL("/panel", origin).href : "https://aivan-studios.vercel.app/panel";
}
