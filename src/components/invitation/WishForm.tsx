"use client";

import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { submitWish } from "@/lib/actions/wishes";
import { AttendanceStatus, WishRow } from "@/lib/types";

interface WishFormProps {
  eventId: string;
  defaultGuestName?: string;
  onWishSubmitted?: (wish: WishRow) => void;
}

/**
 * Public wish submission form. Includes:
 * - Name field (pre-filled from ?to= param if available)
 * - Message textarea with character count
 * - Attendance selector as styled radio buttons (not a dropdown)
 * - Debounced submission (button disables for 3 seconds after submit)
 */
export default function WishForm({
  eventId,
  defaultGuestName = "",
  onWishSubmitted,
}: WishFormProps) {
  const [guestName, setGuestName] = useState(defaultGuestName);
  const [message, setMessage] = useState("");
  const [attendance, setAttendance] = useState<AttendanceStatus>("hadir");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (isSubmitting) return;

      setIsSubmitting(true);
      setSubmitMessage(null);

      const result = await submitWish(eventId, guestName, message, attendance);

      if (result.success) {
        setSubmitMessage({
          type: "success",
          text: "Terima kasih atas ucapan & doanya! 🤍",
        });
        setMessage("");
        if (result.data && onWishSubmitted) {
          onWishSubmitted(result.data);
        }
        // Debounce: keep button disabled for 3 seconds
        setTimeout(() => setIsSubmitting(false), 3000);
      } else {
        setSubmitMessage({
          type: "error",
          text: result.error || "Gagal mengirim ucapan.",
        });
        setIsSubmitting(false);
      }
    },
    [eventId, guestName, message, attendance, isSubmitting, onWishSubmitted]
  );

  const attendanceOptions: { value: AttendanceStatus; label: string; emoji: string }[] = [
    { value: "hadir", label: "Hadir", emoji: "✓" },
    { value: "tidak_hadir", label: "Tidak Hadir", emoji: "✗" },
    { value: "ragu", label: "Belum Pasti", emoji: "?" },
  ];

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="space-y-4"
    >
      <div>
        <label className="block font-body text-xs uppercase tracking-wider text-charcoal/60 mb-1.5">
          Nama
        </label>
        <input
          type="text"
          value={guestName}
          onChange={(e) => setGuestName(e.target.value)}
          placeholder="Nama Anda"
          required
          maxLength={100}
          className="input-base"
        />
      </div>

      <div>
        <label className="block font-body text-xs uppercase tracking-wider text-charcoal/60 mb-1.5">
          Ucapan & Doa
        </label>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tuliskan ucapan dan doa terbaik Anda..."
          required
          maxLength={500}
          rows={3}
          className="input-base resize-none"
        />
        <p className="mt-1 text-right font-body text-[10px] text-charcoal/30">
          {message.length}/500
        </p>
      </div>

      <div>
        <label className="block font-body text-xs uppercase tracking-wider text-charcoal/60 mb-2">
          Konfirmasi Kehadiran
        </label>
        <div className="flex gap-2">
          {attendanceOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setAttendance(opt.value)}
              className={`flex-1 rounded-xl py-2.5 font-body text-xs font-medium
                         transition-all duration-200 border
                         ${
                           attendance === opt.value
                             ? "bg-sage text-white border-sage"
                             : "bg-white text-charcoal/60 border-sage/15 hover:border-sage/30"
                         }`}
            >
              <span className="mr-1">{opt.emoji}</span> {opt.label}
            </button>
          ))}
        </div>
      </div>

      {submitMessage && (
        <motion.p
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className={`font-body text-sm text-center py-2 rounded-lg ${
            submitMessage.type === "success"
              ? "text-sage bg-sage/5"
              : "text-red-600 bg-red-50"
          }`}
        >
          {submitMessage.text}
        </motion.p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="btn-primary w-full"
      >
        {isSubmitting ? "Mengirim..." : "Kirim Ucapan"}
      </button>
    </motion.form>
  );
}