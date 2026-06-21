"use client";

import { useState, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { EventRow, EventInsert } from "@/lib/types";
import { createEvent, togglePublish } from "../../lib/actions/evsnts";
import { formatDateID, isValidSlug } from "@/lib/utils";

interface AdminDashboardProps {
  initialEvents: EventRow[];
  adminSecret: string;
}

export default function AdminDashboard({
  initialEvents,
  adminSecret,
}: AdminDashboardProps) {
  const [events, setEvents] = useState<EventRow[]>(initialEvents);
  const [showForm, setShowForm] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<string | null>(null);
  const [createdLink, setCreatedLink] = useState<string | null>(null);

  // Form state
  const [formSlug, setFormSlug] = useState("");
  const [formBride, setFormBride] = useState("");
  const [formGroom, setFormGroom] = useState("");
  const [formDate, setFormDate] = useState("");
  const [formLocation, setFormLocation] = useState("");
  const [formMapUrl, setFormMapUrl] = useState("");
  const [formCoverUrl, setFormCoverUrl] = useState("");
  const [formMusicUrl, setFormMusicUrl] = useState("");

  const baseUrl = typeof window !== "undefined" ? window.location.origin : "";

  const handleCreate = () => {
    // Client-side validation
    if (!formSlug || !isValidSlug(formSlug)) {
      setFeedback("Slug harus huruf kecil, angka, dan strip. Contoh: budi-ani-2025");
      return;
    }
    if (!formBride.trim() || !formGroom.trim()) {
      setFeedback("Nama kedua mempelai wajib diisi.");
      return;
    }
    if (!formDate) {
      setFeedback("Tanggal acara wajib diisi.");
      return;
    }

    startTransition(async () => {
      const input: EventInsert = {
        slug: formSlug,
        bride_name: formBride.trim(),
        groom_name: formGroom.trim(),
        event_date: new Date(formDate).toISOString(),
        event_location: formLocation.trim(),
        location_map_url: formMapUrl.trim(),
        cover_image_url: formCoverUrl.trim(),
        music_url: formMusicUrl.trim(),
      };

      const result = await createEvent(input);

      if (result.success && result.data) {
        const kelolaLink = `${baseUrl}/kelola/${result.data.slug}?key=${result.data.edit_token}`;
        setCreatedLink(kelolaLink);
        setFeedback(`✓ Event "${formSlug}" berhasil dibuat!`);

        // Reset form
        setFormSlug("");
        setFormBride("");
        setFormGroom("");
        setFormDate("");
        setFormLocation("");
        setFormMapUrl("");
        setFormCoverUrl("");
        setFormMusicUrl("");
        setShowForm(false);

        // Refresh events list
        const { getAllEvents } = await import("../../lib/actions/evsnts");
        const refreshed = await getAllEvents();
        setEvents(refreshed);
      } else {
        setFeedback(`✗ ${result.error}`);
        setCreatedLink(null);
      }

      setTimeout(() => setFeedback(null), 5000);
    });
  };

  const handleTogglePublish = (event: EventRow) => {
    startTransition(async () => {
      const result = await togglePublish(event.id, event.is_published);
      if (result.success) {
        setEvents((prev) =>
          prev.map((e) =>
            e.id === event.id
              ? { ...e, is_published: !e.is_published }
              : e
          )
        );
      }
    });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setFeedback("📋 Link disalin!");
      setTimeout(() => setFeedback(null), 2000);
    });
  };

  return (
    <div className="min-h-screen bg-ivory">
      {/* Header */}
      <header className="bg-white border-b border-sage/10 px-6 py-6">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl text-charcoal">
              Dashboard Admin
            </h1>
            <p className="font-body text-xs text-charcoal/40 mt-1">
              Undangan Engine — Kelola semua klien dari sini
            </p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="btn-primary"
          >
            {showForm ? "Tutup Form" : "+ Event Baru"}
          </button>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-6 py-8">
        {/* Feedback */}
        <AnimatePresence>
          {feedback && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="fixed top-4 left-1/2 -translate-x-1/2 z-50
                         bg-charcoal text-white font-body text-sm
                         px-4 py-2.5 rounded-xl shadow-lg max-w-sm text-center"
            >
              {feedback}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Created link display */}
        <AnimatePresence>
          {createdLink && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6 overflow-hidden"
            >
              <div className="bg-sage/5 border border-sage/20 rounded-2xl p-5">
                <p className="font-body text-sm font-semibold text-sage mb-2">
                  🎉 Link Kelola untuk Klien:
                </p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 font-body text-xs bg-white p-3 rounded-lg text-charcoal break-all border border-sage/10">
                    {createdLink}
                  </code>
                  <button
                    onClick={() => copyToClipboard(createdLink)}
                    className="btn-ghost whitespace-nowrap"
                  >
                    📋 Salin
                  </button>
                </div>
                <p className="font-body text-[10px] text-charcoal/40 mt-2">
                  Kirim link ini ke klien via WhatsApp. Mereka bisa langsung mengelola tamu tanpa login.
                </p>
                <button
                  onClick={() => setCreatedLink(null)}
                  className="btn-ghost text-[10px] mt-2"
                >
                  Tutup
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Create form */}
        <AnimatePresence>
          {showForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden mb-8"
            >
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-sage/5 space-y-4">
                <h2 className="font-body text-sm font-semibold text-charcoal mb-2">
                  Buat Event Baru
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-body text-xs uppercase tracking-wider text-charcoal/60 mb-1">
                      Slug (URL) *
                    </label>
                    <input
                      type="text"
                      value={formSlug}
                      onChange={(e) =>
                        setFormSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))
                      }
                      placeholder="budi-ani-2025"
                      className="input-base"
                    />
                    <p className="font-body text-[10px] text-charcoal/30 mt-1">
                      Akan menjadi: /{formSlug || "..."}
                    </p>
                  </div>

                  <div>
                    <label className="block font-body text-xs uppercase tracking-wider text-charcoal/60 mb-1">
                      Tanggal & Waktu Acara *
                    </label>
                    <input
                      type="datetime-local"
                      value={formDate}
                      onChange={(e) => setFormDate(e.target.value)}
                      className="input-base"
                      placeholder="input"
                    />
                  </div>

                  <div>
                    <label className="block font-body text-xs uppercase tracking-wider text-charcoal/60 mb-1">
                      Nama Mempelai Wanita *
                    </label>
                    <input
                      type="text"
                      value={formBride}
                      onChange={(e) => setFormBride(e.target.value)}
                      placeholder="Anisa Putri"
                      className="input-base"
                    />
                  </div>

                  <div>
                    <label className="block font-body text-xs uppercase tracking-wider text-charcoal/60 mb-1">
                      Nama Mempelai Pria *
                    </label>
                    <input
                      type="text"
                      value={formGroom}
                      onChange={(e) => setFormGroom(e.target.value)}
                      placeholder="Budi Santoso"
                      className="input-base"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block font-body text-xs uppercase tracking-wider text-charcoal/60 mb-1">
                      Lokasi Acara
                    </label>
                    <input
                      type="text"
                      value={formLocation}
                      onChange={(e) => setFormLocation(e.target.value)}
                      placeholder="Hotel Mulia Senayan, Jakarta"
                      className="input-base"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block font-body text-xs uppercase tracking-wider text-charcoal/60 mb-1">
                      Google Maps Embed URL
                    </label>
                    <input
                      type="url"
                      value={formMapUrl}
                      onChange={(e) => setFormMapUrl(e.target.value)}
                      placeholder="https://www.google.com/maps/embed?..."
                      className="input-base"
                    />
                  </div>

                  <div>
                    <label className="block font-body text-xs uppercase tracking-wider text-charcoal/60 mb-1">
                      Cover Image URL
                    </label>
                    <input
                      type="url"
                      value={formCoverUrl}
                      onChange={(e) => setFormCoverUrl(e.target.value)}
                      placeholder="https://..."
                      className="input-base"
                    />
                  </div>

                  <div>
                    <label className="block font-body text-xs uppercase tracking-wider text-charcoal/60 mb-1">
                      Music URL (MP3)
                    </label>
                    <input
                      type="url"
                      value={formMusicUrl}
                      onChange={(e) => setFormMusicUrl(e.target.value)}
                      placeholder="https://...music.mp3"
                      className="input-base"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={handleCreate}
                    disabled={isPending}
                    className="btn-primary"
                  >
                    {isPending ? "Membuat..." : "Buat Event"}
                  </button>
                  <button
                    onClick={() => setShowForm(false)}
                    className="btn-secondary"
                  >
                    Batal
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Events list */}
        <div className="space-y-4">
          <h2 className="font-body text-sm font-semibold text-charcoal">
            Semua Event ({events.length})
          </h2>

          {events.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-sage/5">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-sage/5 mb-4">
                <span className="text-2xl">💒</span>
              </div>
              <p className="font-body text-sm text-charcoal/40">
                Belum ada event. Klik &ldquo;+ Event Baru&rdquo; untuk memulai.
              </p>
            </div>
          ) : (
            events.map((event) => (
              <motion.div
                key={event.id}
                layout
                className="bg-white rounded-2xl p-5 shadow-sm border border-sage/5"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-display text-lg text-charcoal">
                        {event.bride_name} & {event.groom_name}
                      </h3>
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-0.5
                                   font-body text-[10px] font-medium
                                   ${
                                     event.is_published
                                       ? "bg-sage/10 text-sage"
                                       : "bg-gold/10 text-gold"
                                   }`}
                      >
                        {event.is_published ? "Published" : "Draft"}
                      </span>
                    </div>
                    <p className="font-body text-xs text-charcoal/50">
                      /{event.slug} · {formatDateID(event.event_date)}
                    </p>
                    {event.event_location && (
                      <p className="font-body text-xs text-charcoal/40 mt-0.5">
                        📍 {event.event_location}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 ml-4">
                    <button
                      onClick={() => handleTogglePublish(event)}
                      disabled={isPending}
                      className={`btn-ghost text-[10px] ${
                        event.is_published ? "text-gold" : "text-sage"
                      }`}
                    >
                      {event.is_published ? "Unpublish" : "Publish"}
                    </button>
                  </div>
                </div>

                {/* Quick links */}
                <div className="mt-3 pt-3 border-t border-sage/5 flex flex-wrap gap-2">
                  <button
                    onClick={() =>
                      copyToClipboard(
                        `${baseUrl}/kelola/${event.slug}?key=${event.edit_token}`
                      )
                    }
                    className="btn-ghost text-[10px]"
                  >
                    📋 Link Kelola
                  </button>
                  <button
                    onClick={() =>
                      copyToClipboard(`${baseUrl}/${event.slug}`)
                    }
                    className="btn-ghost text-[10px]"
                  >
                    🔗 Link Undangan
                  </button>
                  <a
                    href={`/${event.slug}`}
                    target="_blank"
                    rel="noopener"
                    className="btn-ghost text-[10px]"
                  >
                    👁 Preview
                  </a>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}