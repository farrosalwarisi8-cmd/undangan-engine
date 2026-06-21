import { CountdownValues } from "./types";

/**
 * Generate a URL-safe version of a guest name for ?to= parameter.
 * Preserves readability: "Budi Santoso" → "Budi+Santoso"
 * We use + instead of %20 because it's more readable in WhatsApp messages.
 */
export function toPersonalLink(guestName: string): string {
  return guestName
    .trim()
    .replace(/\s+/g, "+");
}

/**
 * Decode a personal link parameter back to a display name.
 * "Budi+Santoso" → "Budi Santoso"
 */
export function fromPersonalLink(encoded: string): string {
  return decodeURIComponent(encoded.replace(/\+/g, " "));
}

/**
 * Validate slug format: lowercase alphanumeric with hyphens,
 * no leading/trailing hyphens, no consecutive hyphens.
 */
export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/.test(slug) && !slug.includes("--");
}

/**
 * Calculate countdown from now to target date.
 */
export function getCountdown(targetDate: string): CountdownValues {
  const target = new Date(targetDate).getTime();
  const now = Date.now();
  const diff = target - now;

  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
    minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
    seconds: Math.floor((diff % (1000 * 60)) / 1000),
    isPast: false,
  };
}

/**
 * Generate random hex token of given byte length.
 */
export function generateToken(bytes: number = 24): string {
  const array = new Uint8Array(bytes);
  crypto.getRandomValues(array);
  return Array.from(array, (b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Format date to Indonesian locale string.
 */
export function formatDateID(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/**
 * Format time to Indonesian locale.
 */
export function formatTimeID(dateStr: string): string {
  return new Date(dateStr).toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    timeZoneName: "short",
  });
}

/**
 * Simple classname merger (avoids installing clsx for just this).
 */
export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}