import { createClient } from "@supabase/supabase-js";

/**
 * Browser-side Supabase client using the ANON key.
 * Respects RLS policies — can only read published events and approved wishes,
 * and insert new wishes. Cannot access guests or unpublished events.
 *
 * Singleton to avoid creating multiple GoTrue instances.
 */
let client: ReturnType<typeof createClient> | null = null;

export function createBrowserClient() {
  if (client) return client;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

  client = createClient(url, key, {
    realtime: {
      params: { eventsPerSecond: 5 },
    },
  });

  return client;
}