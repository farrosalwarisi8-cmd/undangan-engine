"use server";

import { createServerClient } from "../supabes/server";
import { EventRow, EventInsert, EventPublic, ActionResult } from "@/lib/types";
import { generateToken, isValidSlug } from "@/lib/utils";

/**
 * Fetch a published event by slug — safe for public use.
 * Returns null if not found or not published.
 */
export async function getPublicEvent(
  slug: string
): Promise<EventPublic | null> {
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .eq("slug", slug)
    .eq("is_published", true)
    .single();

  if (error || !data) return null;

  // Strip edit_token before returning to client
  const { edit_token, ...publicData } = data as EventRow;
  return publicData;
}

/**
 * Fetch event with token validation — for /kelola pages.
 * Returns full event including edit_token match confirmation.
 */
export async function getEventWithToken(
  slug: string,
  token: string
): Promise<ActionResult<EventRow>> {
  if (!token || token.length < 10) {
    return { success: false, error: "Token tidak valid." };
  }

  const supabase = createServerClient();
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .eq("slug", slug)
    .single();

  if (error || !data) {
    return { success: false, error: "Event tidak ditemukan." };
  }

  const event = data as EventRow;
  if (event.edit_token !== token) {
    return { success: false, error: "Token tidak cocok. Akses ditolak." };
  }

  return { success: true, data: event };
}

/**
 * Create a new event — admin only.
 */
export async function createEvent(
  input: EventInsert
): Promise<ActionResult<{ slug: string; edit_token: string }>> {
  // Validate
  if (!input.slug || !isValidSlug(input.slug)) {
    return {
      success: false,
      error: "Slug harus huruf kecil, angka, dan strip. Contoh: budi-ani-2025",
    };
  }
  if (!input.bride_name?.trim()) {
    return { success: false, error: "Nama mempelai wanita wajib diisi." };
  }
  if (!input.groom_name?.trim()) {
    return { success: false, error: "Nama mempelai pria wajib diisi." };
  }
  if (!input.event_date) {
    return { success: false, error: "Tanggal acara wajib diisi." };
  }

  const supabase = createServerClient();
  const editToken = generateToken(24);

  const { data, error } = await supabase
    .from("events")
    .insert({
      ...input,
      bride_name: input.bride_name.trim(),
      groom_name: input.groom_name.trim(),
      edit_token: editToken,
    })
    .select("slug, edit_token")
    .single();

  if (error) {
    if (error.code === "23505") {
      return {
        success: false,
        error: `Slug "${input.slug}" sudah digunakan. Pilih yang lain.`,
      };
    }
    return { success: false, error: `Gagal membuat event: ${error.message}` };
  }

  return { success: true, data: data as { slug: string; edit_token: string } };
}

/**
 * Fetch all events — admin only. Includes edit_token.
 */
export async function getAllEvents(): Promise<EventRow[]> {
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return [];
  return (data as EventRow[]) ?? [];
}

/**
 * Toggle publish status — admin only.
 */
export async function togglePublish(
  eventId: string,
  currentStatus: boolean
): Promise<ActionResult> {
  const supabase = createServerClient();
  const { error } = await supabase
    .from("events")
    .update({ is_published: !currentStatus })
    .eq("id", eventId);

  if (error) {
    return { success: false, error: error.message };
  }
  return { success: true };
}