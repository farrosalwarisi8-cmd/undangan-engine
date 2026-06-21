import { createClient } from "@supabase/supabase-js";

/**
 * Server-side Supabase client using SERVICE ROLE key.
 * This bypasses RLS — used in server actions where we manually
 * validate the edit_token before performing writes.
 *
 * NEVER import this in client components.
 */
export function createServerClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY env vars"
    );
  }

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}