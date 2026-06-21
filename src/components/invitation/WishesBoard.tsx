"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { createBrowserClient } from "../../lib/supabes/client";
import { WishRow } from "@/lib/types";

interface WishesBoardProps {
  eventId: string;
  initialWishes: WishRow[];
}

/**
 * Realtime wishes board. Subscribes to Supabase Realtime channel
 * filtered by event_id. New wishes animate in from the top.
 */
export default function WishesBoard({
  eventId,
  initialWishes,
}: WishesBoardProps) {
  const [wishes, setWishes] = useState<WishRow[]>(initialWishes);

  useEffect(() => {
    const supabase = createBrowserClient();

    const channel = supabase
      .channel(`wishes-${eventId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "wishes",
          filter: `event_id=eq.${eventId}`,
        },
        (payload) => {
          const newWish = payload.new as WishRow;
          // Only show approved wishes
          if (newWish.is_approved) {
            setWishes((prev) => [newWish, ...prev]);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [eventId]);

  /**
   * Also expose a way for the parent WishForm to optimistically add
   * a wish without waiting for realtime. This method is called via
   * the onWishSubmitted callback.
   */
  const addWishOptimistically = (wish: WishRow) => {
    setWishes((prev) => {
      // Avoid duplicate if realtime already delivered it
      if (prev.some((w) => w.id === wish.id)) return prev;
      return [wish, ...prev];
    });
  };

  const attendanceLabel = (status: string) => {
    switch (status) {
      case "hadir":
        return "Akan Hadir ✓";
      case "tidak_hadir":
        return "Tidak Hadir";
      case "ragu":
        return "Belum Pasti";
      default:
        return "";
    }
  };

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "Baru saja";
    if (mins < 60) return `${mins} menit lalu`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours} jam lalu`;
    const days = Math.floor(hours / 24);
    return `${days} hari lalu`;
  };

  // Export the optimistic add function through a ref-like pattern
  // by attaching it to window for the parent to call
  useEffect(() => {
    (window as unknown as Record<string, unknown>).__addWishOptimistic = addWishOptimistically;
    return () => {
      delete (window as unknown as Record<string, unknown>).__addWishOptimistic;
    };
  }, []);

  if (wishes.length === 0) {
    return (
      <div className="py-12 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-sage/5 mb-4">
          <span className="text-2xl">💌</span>
        </div>
        <p className="font-body text-sm text-charcoal/40">
          Belum ada ucapan. Jadilah yang pertama!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3 max-h-[400px] overflow-y-auto custom-scrollbar pr-2">
      <AnimatePresence initial={false}>
        {wishes.map((wish) => (
          <motion.div
            key={wish.id}
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.3 }}
            className="rounded-2xl bg-white p-4 shadow-sm border border-sage/5"
          >
            <div className="flex items-start justify-between mb-2">
              <div>
                <p className="font-body text-sm font-semibold text-charcoal">
                  {wish.guest_name}
                </p>
                <p className="font-body text-[10px] text-charcoal/30">
                  {timeAgo(wish.created_at)}
                </p>
              </div>
              <span
                className={`inline-flex items-center rounded-full px-2 py-0.5
                           font-body text-[10px] font-medium
                           ${
                             wish.attendance === "hadir"
                               ? "bg-sage/10 text-sage"
                               : wish.attendance === "tidak_hadir"
                               ? "bg-blush/10 text-blush-dark"
                               : "bg-gold/10 text-gold"
                           }`}
              >
                {attendanceLabel(wish.attendance)}
              </span>
            </div>
            <p className="font-body text-sm text-charcoal/70 leading-relaxed">
              {wish.message}
            </p>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}