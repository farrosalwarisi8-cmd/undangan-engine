// =============================================================================
// Canonical TypeScript types mirroring the database schema.
// Every table gets a Row type (what comes from DB) and an Insert type
// (what we send to DB, with server-generated fields omitted).
// =============================================================================

export type AttendanceStatus = "hadir" | "tidak_hadir" | "ragu";

// --- Events ---
export interface EventRow {
  id: string;
  slug: string;
  bride_name: string;
  groom_name: string;
  event_date: string; // ISO 8601 from Postgres timestamptz
  event_location: string;
  location_map_url: string;
  cover_image_url: string;
  gallery_urls: string[];
  music_url: string;
  is_published: boolean;
  auto_approve_wishes: boolean;
  edit_token: string;
  created_at: string;
}

export interface EventInsert {
  slug: string;
  bride_name: string;
  groom_name: string;
  event_date: string;
  event_location?: string;
  location_map_url?: string;
  cover_image_url?: string;
  gallery_urls?: string[];
  music_url?: string;
}

// Public-safe subset (never expose edit_token to client)
export type EventPublic = Omit<EventRow, "edit_token">;

// --- Guests ---
export interface GuestRow {
  id: string;
  event_id: string;
  guest_name: string;
  phone_number: string | null;
  personal_link: string;
  is_sent: boolean;
  created_at: string;
}

export interface GuestInsert {
  event_id: string;
  guest_name: string;
  phone_number?: string | null;
  personal_link: string;
}

// --- Wishes ---
export interface WishRow {
  id: string;
  event_id: string;
  guest_name: string;
  message: string;
  attendance: AttendanceStatus;
  is_approved: boolean;
  created_at: string;
}

export interface WishInsert {
  event_id: string;
  guest_name: string;
  message: string;
  attendance: AttendanceStatus;
  is_approved?: boolean;
}

// --- UI-specific types ---
export interface CountdownValues {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

export interface ActionResult<T = void> {
  success: boolean;
  data?: T;
  error?: string;
}