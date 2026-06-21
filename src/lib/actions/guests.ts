"use server";

import { createServerClient } from "../supabes/server";
import { GuestRow, ActionResult } from "@/lib/types";
import { toPersonalLink } from "@/lib/utils";

/**
 * Validate edit_token before any guest operation.
 * Returns the event_id if valid.
 */
async function validateToken(
  slug: string,
  token: string
): Promise<ActionResult<string>> {
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from("events")
    .select("id, edit_token")
    .eq("slug", slug)
    .single();

  if (error || !data) {
    return { success: false, error: "Event tidak ditemukan." };
  }
  if (data.edit_token !== token) {
    return { success: false, error: "Token tidak valid." };
  }
  return { success: true, data: data.id };
}

/**
 * Get all guests for an event — requires token.
 */
export async function getGuests(
  slug: string,
  token: string
): Promise<ActionResult<GuestRow[]>> {
  const validation = await validateToken(slug, token);
  if (!validation.success) return { success: false, error: validation.error };

  const supabase = createServerClient();
  const { data, error } = await supabase
    .from("guests")
    .select("*")
    .eq("event_id", validation.data)
    .order("created_at", { ascending: true });

  if (error) return { success: false, error: error.message };
  return { success: true, data: (data as GuestRow[]) ?? [] };
}

/**
 * Add a single guest — requires token.
 */
export async function addGuest(
  slug: string,
  token: string,
  guestName: string,
  phoneNumber?: string
): Promise<ActionResult<GuestRow>> {
  const validation = await validateToken(slug, token);
  if (!validation.success) return { success: false, error: validation.error };

  const trimmed = guestName.trim();
  if (!trimmed) return { success: false, error: "Nama tamu tidak boleh kosong." };

  const supabase = createServerClient();
  const { data, error } = await supabase
    .from("guests")
    .insert({
      event_id: validation.data,
      guest_name: trimmed,
      phone_number: phoneNumber?.trim() || null,
      personal_link: toPersonalLink(trimmed),
    })
    .select("*")
    .single();

  if (error) return { success: false, error: error.message };
  return { success: true, data: data as GuestRow };
}

/**
 * Bulk add guests — parse textarea input (one name per line).
 * Returns count of successfully added guests.
 */
export async function addGuestsBulk(
  slug: string,
  token: string,
  rawText: string
): Promise<ActionResult<{ added: number; skipped: number }>> {
  const validation = await validateToken(slug, token);
  if (!validation.success) return { success: false, error: validation.error };

  const names = rawText
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (names.length === 0) {
    return { success: false, error: "Tidak ada nama yang valid." };
  }

  // Deduplicate within the batch
  const unique = [...new Set(names)];

  const rows = unique.map((name) => ({
    event_id: validation.data!,
    guest_name: name,
    personal_link: toPersonalLink(name),
  }));

  const supabase = createServerClient();
  const { data, error } = await supabase
    .from("guests")
    .insert(rows)
    .select("id");

  if (error) return { success: false, error: error.message };

  return {
    success: true,
    data: {
      added: data?.length ?? 0,
      skipped: names.length - unique.length,
    },
  };
}

/**
 * Toggle is_sent status for a guest.
 */
export async function toggleGuestSent(
  slug: string,
  token: string,
  guestId: string,
  currentStatus: boolean
): Promise<ActionResult> {
  const validation = await validateToken(slug, token);
  if (!validation.success) return { success: false, error: validation.error };

  const supabase = createServerClient();
  const { error } = await supabase
    .from("guests")
    .update({ is_sent: !currentStatus })
    .eq("id", guestId)
    .eq("event_id", validation.data);

  if (error) return { success: false, error: error.message };
  return { success: true };
}

/**
 * Delete a guest.
 */
export async function deleteGuest(
  slug: string,
  token: string,
  guestId: string
): Promise<ActionResult> {
  const validation = await validateToken(slug, token);
  if (!validation.success) return { success: false, error: validation.error };

  const supabase = createServerClient();
  const { error } = await supabase
    .from("guests")
    .delete()
    .eq("id", guestId)
    .eq("event_id", validation.data);

  if (error) return { success: false, error: error.message };
  return { success: true };
}