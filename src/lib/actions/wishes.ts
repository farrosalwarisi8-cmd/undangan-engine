"use server";

import { createServerClient } from "../supabes/server";
import { WishRow, WishInsert, AttendanceStatus, ActionResult } from "@/lib/types";

/**
 * Submit a new wish — public action.
 * Rate limiting: we check if the same guest_name submitted to the same event
 * in the last 30 seconds. Not bulletproof, but prevents accidental double-submits
 * and casual spam without requiring auth.
 */
export async function submitWish(
  eventId: string,
  guestName: string,
  message: string,
  attendance: AttendanceStatus
): Promise<ActionResult<WishRow>> {
  const trimmedName = guestName.trim();
  const trimmedMessage = message.trim();

  if (!trimmedName) return { success: false, error: "Nama wajib diisi." };
  if (!trimmedMessage) return { success: false, error: "Ucapan wajib diisi." };
  if (trimmedMessage.length > 500) {
    return { success: false, error: "Ucapan maksimal 500 karakter." };
  }

  const supabase = createServerClient();

  // Spam check: same name + same event within 30 seconds
  const thirtySecondsAgo = new Date(Date.now() - 30_000).toISOString();
  const { data: recentDupe } = await supabase
    .from("wishes")
    .select("id")
    .eq("event_id", eventId)
    .eq("guest_name", trimmedName)
    .gte("created_at", thirtySecondsAgo)
    .limit(1);

  if (recentDupe && recentDupe.length > 0) {
    return {
      success: false,
      error: "Anda baru saja mengirim ucapan. Tunggu sebentar ya.",
    };
  }

  // Check if event has auto_approve enabled
  const { data: eventData } = await supabase
    .from("events")
    .select("auto_approve_wishes")
    .eq("id", eventId)
    .single();

  const autoApprove = eventData?.auto_approve_wishes ?? true;

  const { data, error } = await supabase
    .from("wishes")
    .insert({
      event_id: eventId,
      guest_name: trimmedName,
      message: trimmedMessage,
      attendance,
      is_approved: autoApprove,
    })
    .select("*")
    .single();

  if (error) return { success: false, error: "Gagal mengirim ucapan." };
  return { success: true, data: data as WishRow };
}

/**
 * Get approved wishes for an event — public.
 */
export async function getApprovedWishes(eventId: string): Promise<WishRow[]> {
  const supabase = createServerClient();
  const { data } = await supabase
    .from("wishes")
    .select("*")
    .eq("event_id", eventId)
    .eq("is_approved", true)
    .order("created_at", { ascending: false });

  return (data as WishRow[]) ?? [];
}