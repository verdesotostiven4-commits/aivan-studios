import { test } from "node:test";
import assert from "node:assert/strict";
import { getSupabaseTarget, panelReturnUrl } from "../lib/supabase-target.ts";

const live = "https://aaaaaaaaaaaaaaaaaaaa.supabase.co";
const trial = "https://bbbbbbbbbbbbbbbbbbbb.supabase.co";
const origin = "https://preview.example.com";

test("Las vistas previas no reutilizan el proyecto principal ni el anterior", () => {
  const original = process.env;
  try {
    process.env = {
      NEXT_PUBLIC_VERCEL_ENV: "preview", NEXT_PUBLIC_SUPABASE_URL: live,
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "public-a", SUPABASE_URL: live,
    };
    assert.equal(getSupabaseTarget(), null);
    process.env.NEXT_PUBLIC_SUPABASE_PREVIEW_URL = trial;
    assert.equal(getSupabaseTarget(), null);
    process.env.NEXT_PUBLIC_SUPABASE_PREVIEW_PUBLISHABLE_KEY = "public-b";
    assert.deepEqual(getSupabaseTarget(), {url:trial, key:"public-b"});
    assert.equal(panelReturnUrl(origin), origin + "/panel");
    for (const url of [live+"/", "https://nfwteklhqnkzlqnnhtem.supabase.co", "https://example.com", "", trial+".example.org"]) {
      process.env.NEXT_PUBLIC_SUPABASE_PREVIEW_URL = url;
      assert.equal(getSupabaseTarget(), null);
    }
    process.env.NEXT_PUBLIC_SUPABASE_PREVIEW_URL = trial;
    process.env.NEXT_PUBLIC_VERCEL_ENV = "production";
    assert.deepEqual(getSupabaseTarget(), {url:live, key:"public-a"});
    assert.equal(panelReturnUrl(origin),"https://aivan-studios.vercel.app/panel");
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    assert.equal(getSupabaseTarget(), null);
  } finally {
    process.env = original;
  }
});
