"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { EventPublic, WishRow } from "@/lib/types";
import { formatDateID, formatTimeID } from "@/lib/utils";
import EnvelopeReveal from "@/components/invitation/EnvelopeReveal";
import CountdownTimer from "@/components/invitation/CountdownTimer";
import MusicToggle from "@/components/invitation/MusicToggle";
import Gallery from "@/components/invitation/Gallery";
import WishForm from "@/components/invitation/WishForm";
import WishesBoard from "@/components/invitation/WishesBoard";
import ScrollReveal from "@/components/invitation/ScrollReveal";

interface InvitationPageProps {
  event: EventPublic;
  initialWishes: WishRow[];
  guestName: string;
}

export default function InvitationPage({
  event,
  initialWishes,
  guestName,
}: InvitationPageProps) {
  const [isEnvelopeOpen, setIsEnvelopeOpen] = useState(false);

  return (
    <>
      {/* Envelope Reveal — covers the entire page until opened */}
      {!isEnvelopeOpen && (
        <EnvelopeReveal
          guestName={guestName}
          brideName={event.bride_name}
          groomName={event.groom_name}
          onOpen={() => setIsEnvelopeOpen(true)}
        />
      )}

      {/* Music toggle — only shown after envelope is opened */}
      {isEnvelopeOpen && event.music_url && (
        <MusicToggle musicUrl={event.music_url} />
      )}

      {/* Main invitation content */}
      <main className="min-h-screen bg-ivory">
        {/* ===== HERO SECTION ===== */}
        <section className="relative min-h-screen flex flex-col items-center justify-center px-6 py-20 overflow-hidden">
          {/* Background decoration — subtle radial gradient */}
          <div className="absolute inset-0 bg-gradient-to-b from-sage/5 via-transparent to-transparent" />

          {/* Cover image as background if available */}
          {event.cover_image_url && (
            <div
              className="absolute inset-0 opacity-10"
              style={{
                backgroundImage: `url(${event.cover_image_url})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                filter: "blur(30px) saturate(0.5)",
              }}
            />
          )}

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={isEnvelopeOpen ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="relative z-10 text-center max-w-lg mx-auto"
          >
            {/* Decorative top */}
            <div className="flex justify-center mb-8">
              <svg
                width="40"
                height="40"
                viewBox="0 0 40 40"
                className="text-gold/60"
              >
                <path
                  d="M20 5C20 5 12 12 12 22C12 28 16 33 20 35C24 33 28 28 28 22C28 12 20 5 20 5Z"
                  stroke="currentColor"
                  strokeWidth="1"
                  fill="none"
                />
                <line
                  x1="20"
                  y1="10"
                  x2="20"
                  y2="33"
                  stroke="currentColor"
                  strokeWidth="0.5"
                />
              </svg>
            </div>

            <p className="font-body text-xs tracking-[0.35em] uppercase text-sage mb-6">
              The Wedding Of
            </p>

            <h1 className="font-display text-5xl md:text-7xl text-charcoal leading-tight mb-2">
              {event.bride_name}
            </h1>
            <p className="font-display text-2xl md:text-3xl text-gold my-2">&</p>
            <h1 className="font-display text-5xl md:text-7xl text-charcoal leading-tight">
              {event.groom_name}
            </h1>

            {/* Guest name — personal touch */}
            {guestName && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={isEnvelopeOpen ? { opacity: 1 } : {}}
                transition={{ delay: 0.8 }}
                className="mt-10 pt-6 border-t border-sage/10"
              >
                <p className="font-body text-[10px] tracking-[0.3em] uppercase text-charcoal/40 mb-1">
                  Dear
                </p>
                <p className="font-display text-xl md:text-2xl text-sage italic">
                  {guestName}
                </p>
              </motion.div>
            )}

            {/* Scroll indicator */}
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
              className="mt-12 text-charcoal/20"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" className="mx-auto">
                <path
                  d="M12 5v14M5 12l7 7 7-7"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              </svg>
            </motion.div>
          </motion.div>
        </section>

        {/* ===== DATE & COUNTDOWN ===== */}
        <section className="px-6 py-20 bg-white">
          <div className="max-w-lg mx-auto text-center">
            <ScrollReveal>
              <p className="font-body text-xs tracking-[0.3em] uppercase text-sage mb-4">
                Save The Date
              </p>
              <p className="font-display text-2xl md:text-3xl text-charcoal mb-2">
                {formatDateID(event.event_date)}
              </p>
              <p className="font-body text-sm text-charcoal/50 mb-10">
                {formatTimeID(event.event_date)}
              </p>
            </ScrollReveal>

            <ScrollReveal delay={0.2}>
              <CountdownTimer targetDate={event.event_date} />
            </ScrollReveal>
          </div>
        </section>

        {/* ===== LOCATION ===== */}
        {event.event_location && (
          <section className="px-6 py-20">
            <div className="max-w-lg mx-auto text-center">
              <ScrollReveal>
                <p className="font-body text-xs tracking-[0.3em] uppercase text-sage mb-4">
                  Lokasi Acara
                </p>
                <p className="font-display text-xl md:text-2xl text-charcoal mb-6">
                  {event.event_location}
                </p>
              </ScrollReveal>

              {event.location_map_url && (
                <ScrollReveal delay={0.2}>
                  <div className="rounded-2xl overflow-hidden shadow-sm border border-sage/10">
                    <iframe
                      src={event.location_map_url}
                      width="100%"
                      height="300"
                      style={{ border: 0 }}
                      allowFullScreen
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      title="Lokasi Acara"
                    />
                  </div>
                  <a
                    href={event.location_map_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary mt-4 text-xs"
                  >
                    Buka di Google Maps →
                  </a>
                </ScrollReveal>
              )}
            </div>
          </section>
        )}

        {/* ===== GALLERY ===== */}
        {event.gallery_urls && event.gallery_urls.length > 0 && (
          <section className="px-6 py-20 bg-white">
            <div className="max-w-2xl mx-auto">
              <ScrollReveal>
                <p className="font-body text-xs tracking-[0.3em] uppercase text-sage mb-8 text-center">
                  Our Moments
                </p>
              </ScrollReveal>
              <Gallery images={event.gallery_urls} />
            </div>
          </section>
        )}

        {/* ===== WISHES SECTION ===== */}
        <section className="px-6 py-20">
          <div className="max-w-lg mx-auto">
            <ScrollReveal>
              <p className="font-body text-xs tracking-[0.3em] uppercase text-sage mb-2 text-center">
                Ucapan & Doa
              </p>
              <p className="font-display text-xl text-charcoal mb-8 text-center">
                Kirimkan Ucapan Terbaik Anda
              </p>
            </ScrollReveal>

            <ScrollReveal delay={0.1}>
              <div className="rounded-3xl bg-white p-6 md:p-8 shadow-sm border border-sage/5 mb-8">
                <WishForm
                  eventId={event.id}
                  defaultGuestName={guestName}
                  onWishSubmitted={(wish) => {
                    // Optimistically add to the board via global function
                    const fn = (window as unknown as Record<string, unknown>)
                      .__addWishOptimistic as ((w: WishRow) => void) | undefined;
                    if (fn) fn(wish);
                  }}
                />
              </div>
            </ScrollReveal>

            <ScrollReveal delay={0.2}>
              <WishesBoard eventId={event.id} initialWishes={initialWishes} />
            </ScrollReveal>
          </div>
        </section>

        {/* ===== FOOTER ===== */}
        <footer className="px-6 py-12 text-center border-t border-sage/5">
          <p className="font-body text-[10px] text-charcoal/30 tracking-wider uppercase">
            Powered by Undangan Engine
          </p>
        </footer>
      </main>
    </>
  );
}