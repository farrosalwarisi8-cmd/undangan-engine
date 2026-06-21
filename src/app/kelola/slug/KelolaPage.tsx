"use client";

import { useState, useCallback, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { EventRow, GuestRow } from "@/lib/types";
import { formatDateID } from "@/lib/utils";
import {
  addGuest,
  addGuestsBulk,
  toggleGuestSent,
  deleteGuest,
} from "@/lib/actions/guests";

interface KelolaPageProps {
  event: EventRow;
  initialGuests: GuestRow[];
  token: string;
}

export default function KelolaPage({
  event,
  initialGuests,
  token,
}: KelolaPageProps) {
  const [guests, setGuests] = useState<GuestRow[]>(initialGuests);
  const [newName, setNewName] = useState("");
  const [bulkText, setBulkText] = useState("");
  const [showBulk, setShowBulk] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const baseUrl = typeof window !== "undefined" ? window.location.origin : "";
  const sentCount = guests.filter((g) => g.is_sent).length;

  const handleAddSingle = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!newName.trim()) return;

      startTransition(async () => {
        const result = await addGuest(event.slug, token, newName.trim());
        if (result.success && result.data) {
          setGuests((prev) => [...prev, result.data!]);
          setNewName("");
          setFeedback(`✓ "${result.data.guest_name}" ditambahkan`);
        } else {
          setFeedback(`✗ ${result.error}`);
        }
        setTimeout(() => setFeedback(null), 3000);
      });
    },
    [newName, event.slug, token]
  );

  const handleBulkAdd = useCallback(async () => {
    if (!bulkText.trim()) return;

    startTransition(async () => {
      const result = await addGuestsBulk(event.slug, token, bulkText);
      if (result.success && result.data) {
        setFeedback(
          `✓ ${result.data.added} tamu ditambahkan${
            result.data.skipped > 0 ? `, ${result.data.skipped} duplikat dilewati` : ""
          }`
        );
        setBulkText("");
        setShowBulk(false);
        // Reload guests
        const { getGuests } = await import("@/lib/actions/guests");
        const refreshed = await getGuests(event.slug, token);
        if (refreshed.success && refreshed.data) {
          setGuests(refreshed.data);
        }
      } else {
        setFeedback(`✗ ${result.error}`);
      }
      setTimeout(() => setFeedback(null), 3000);
    });
  }, [bulkText, event.slug, token]);

  const handleToggleSent = useCallback(
    async (guest: GuestRow) => {
      startTransition(async () => {
        const result = await toggleGuestSent(
          event.slug,
          token,
          guest.id,
          guest.is_sent
        );
        if (result.success) {
          setGuests((prev) =>
            prev.map((g) =>
              g.id === guest.id ? { ...g, is_sent: !g.is_sent } : g
            )
          );
        }
      });
    },
    [event.slug, token]
  );

  const handleDelete = useCallback(
    async (guest: GuestRow) => {
      if (!confirm(`Hapus tamu "${guest.guest_name}"?`)) return;

      startTransition(async () => {
        const result = await deleteGuest(event.slug, token, guest.id);
        if (result.success) {
          setGuests((prev) => prev.filter((g) => g.id !== guest.id));
        }
      });
    },
    [event.slug, token]
  );

  const copyLink = (guest: GuestRow) => {
    const link = `${baseUrl}/${event.slug}?to=${guest.personal_link}`;
    navigator.clipboard.writeText(link).then(() => {
      setFeedback(`📋 Link untuk "${guest.guest_name}" disalin!`);
      setTimeout(() => setFeedback(null), 2000);
    });
  };

  return (
    <div className="min-h-screen bg-ivory">
      {/* Header */}
      <header className="bg-white border-b border-sage/10 px-6 py-6">
        <div className="max-w-2xl mx-auto">
          <p className="font-body text-xs tracking-[0.2em] uppercase text-sage mb-1">
            Kelola Undangan
          </p>
          <h1 className="font-display text-2xl text-charcoal">
            {event.bride_name} & {event.groom_name}
          </h1>
          <p className="font-body text-sm text-charcoal/50 mt-1">
            {formatDateID(event.event_date)} · /{event.slug}
          </p>
          <div className="flex items-center gap-2 mt-3">
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5
                         text-[10px] font-medium font-body
                         ${
                           event.is_published
                             ? "bg-sage/10 text-sage"
                             : "bg-gold/10 text-gold"
                         }`}
            >
              {event.is_published ? "Published" : "Draft"}
            </span>
          </div>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-6 py-8">
        {/* Feedback toast */}
        <AnimatePresence>
          {feedback && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="fixed top-4 left-1/2 -translate-x-1/2 z-50
                         bg-charcoal text-white font-body text-sm
                         px-4 py-2.5 rounded-xl shadow-lg"
            >
              {feedback}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Progress bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <p className="font-body text-sm text-charcoal/70">
              Progress Pengiriman
            </p>
            <p className="font-body text-sm font-semibold text-sage">
              {sentCount} / {guests.length} tamu
            </p>
          </div>
          <div className="h-2 bg-sage/10 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-sage rounded-full"
              initial={{ width: 0 }}
              animate={{
                width:
                  guests.length > 0
                    ? `${(sentCount / guests.length) * 100}%`
                    : "0%",
              }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>

        {/* Add guest form */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-sage/5 mb-6">
          <h2 className="font-body text-sm font-semibold text-charcoal mb-4">
            Tambah Tamu
          </h2>

          <form onSubmit={handleAddSingle} className="flex gap-2 mb-3">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Nama tamu..."
              className="input-base flex-1"
            />
            <button
              type="submit"
              disabled={isPending || !newName.trim()}
              className="btn-primary whitespace-nowrap"
            >
              + Tambah
            </button>
          </form>

          <button
            type="button"
            onClick={() => setShowBulk(!showBulk)}
            className="btn-ghost text-xs"
          >
            {showBulk ? "Tutup" : "Tambah banyak sekaligus"}
          </button>

          <AnimatePresence>
            {showBulk && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <textarea
                  value={bulkText}
                  onChange={(e) => setBulkText(e.target.value)}
                  placeholder={"Satu nama per baris:\nBudi Santoso\nAni Wijaya\nSiti Rahayu"}
                  rows={5}
                  className="input-base mt-3 resize-none"
                />
                <button
                  type="button"
                  onClick={handleBulkAdd}
                  disabled={isPending || !bulkText.trim()}
                  className="btn-primary mt-2 text-xs"
                >
                  Tambahkan Semua
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Guest list */}
        <div className="bg-white rounded-2xl shadow-sm border border-sage/5 overflow-hidden">
          <div className="p-4 border-b border-sage/5">
            <h2 className="font-body text-sm font-semibold text-charcoal">
              Daftar Tamu ({guests.length})
            </h2>
          </div>

          {guests.length === 0 ? (
            <div className="p-8 text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-sage/5 mb-3">
                <span className="text-xl">📋</span>
              </div>
              <p className="font-body text-sm text-charcoal/40">
                Belum ada tamu. Mulai tambahkan nama-nama di atas.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-sage/5">
              {guests.map((guest) => (
                <motion.div
                  key={guest.id}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="p-4 flex items-center gap-3"
                >
                  {/* Sent status toggle */}
                  <button
                    onClick={() => handleToggleSent(guest)}
                    className={`w-5 h-5 rounded-md border-2 flex-shrink-0
                               flex items-center justify-center transition-all
                               ${
                                 guest.is_sent
                                   ? "bg-sage border-sage text-white"
                                   : "border-sage/30 hover:border-sage/50"
                               }`}
                    aria-label={guest.is_sent ? "Tandai belum dikirim" : "Tandai sudah dikirim"}
                  >
                    {guest.is_sent && (
                      <svg width="12" height="12" viewBox="0 0 12 12">
                        <path
                          d="M2 6l3 3 5-5"
                          stroke="currentColor"
                          strokeWidth="2"
                          fill="none"
                          strokeLinecap="round"
                        />
                      </svg>
                    )}
                  </button>

                  {/* Name and link */}
                  <div className="flex-1 min-w-0">
                    <p
                      className={`font-body text-sm truncate ${
                        guest.is_sent ? "text-charcoal/50 line-through" : "text-charcoal"
                      }`}
                    >
                      {guest.guest_name}
                    </p>
                    <p className="font-body text-[10px] text-charcoal/30 truncate">
                      /{event.slug}?to={guest.personal_link}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => copyLink(guest)}
                      className="btn-ghost"
                      title="Salin link"
                    >
                      📋
                    </button>
                    <button
                      onClick={() => handleDelete(guest)}
                      className="btn-ghost text-red-400 hover:text-red-600 hover:bg-red-50"
                      title="Hapus"
                    >
                      🗑
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}