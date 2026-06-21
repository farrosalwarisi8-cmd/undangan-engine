"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface EnvelopeRevealProps {
  guestName: string;
  brideName: string;
  groomName: string;
  onOpen: () => void;
}

/**
 * Signature interaction: an envelope that the guest "opens" to reveal the invitation.
 * Creates a ceremonial moment before seeing the content.
 *
 * Design: minimal sage-colored envelope with gold seal. Tapping unfolds
 * the flap and the content slides up and fades away, revealing the page beneath.
 */
export default function EnvelopeReveal({
  guestName,
  brideName,
  groomName,
  onOpen,
}: EnvelopeRevealProps) {
  const [isOpening, setIsOpening] = useState(false);

  const handleOpen = () => {
    setIsOpening(true);
    // Wait for animation to complete before telling parent
    setTimeout(onOpen, 1200);
  };

  return (
    <AnimatePresence>
      {!isOpening ? (
        <motion.div
          key="envelope"
          className="fixed inset-0 z-50 flex items-center justify-center bg-ivory"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, delay: 0.7 }}
        >
          <div className="flex flex-col items-center px-6 text-center">
            {/* Decorative botanical element */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="mb-6"
            >
              <svg
                width="80"
                height="80"
                viewBox="0 0 80 80"
                fill="none"
                className="text-sage/40"
              >
                {/* Simple leaf/botanical motif */}
                <path
                  d="M40 10C40 10 25 25 25 45C25 55 32 65 40 70C48 65 55 55 55 45C55 25 40 10 40 10Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  fill="none"
                />
                <path
                  d="M40 20V65"
                  stroke="currentColor"
                  strokeWidth="1"
                />
                <path
                  d="M33 35C36 32 38 28 40 25"
                  stroke="currentColor"
                  strokeWidth="1"
                />
                <path
                  d="M47 35C44 32 42 28 40 25"
                  stroke="currentColor"
                  strokeWidth="1"
                />
                <path
                  d="M31 48C35 44 38 38 40 33"
                  stroke="currentColor"
                  strokeWidth="1"
                />
                <path
                  d="M49 48C45 44 42 38 40 33"
                  stroke="currentColor"
                  strokeWidth="1"
                />
              </svg>
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="font-body text-xs tracking-[0.3em] uppercase text-sage mb-3"
            >
              Undangan Pernikahan
            </motion.p>

            <motion.h2
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
              className="font-display text-3xl md:text-4xl text-charcoal mb-2"
            >
              {brideName} & {groomName}
            </motion.h2>

            {guestName && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.8 }}
                className="mt-6 mb-2"
              >
                <p className="font-body text-xs text-charcoal/50 mb-1">
                  Kepada Yth.
                </p>
                <p className="font-display text-xl text-charcoal">
                  {guestName}
                </p>
              </motion.div>
            )}

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 1.0 }}
              className="mt-8"
            >
              <button
                onClick={handleOpen}
                className="group relative inline-flex items-center gap-2 rounded-full
                           border border-gold/40 bg-transparent px-8 py-3
                           font-body text-sm font-medium text-gold
                           transition-all duration-300
                           hover:bg-gold/5 hover:border-gold/60"
              >
                <span>Buka Undangan</span>
                <motion.span
                  animate={{ y: [0, -3, 0] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                >
                  ↑
                </motion.span>
              </button>
            </motion.div>
          </div>
        </motion.div>
      ) : (
        <motion.div
          key="opening"
          className="fixed inset-0 z-50 flex items-center justify-center bg-ivory"
          animate={{ opacity: 0, scale: 1.1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
        >
          <motion.div
            animate={{ y: -100, opacity: 0 }}
            transition={{ duration: 0.6, ease: "easeIn" }}
            className="text-center"
          >
            <p className="font-display text-2xl text-charcoal">
              {brideName} & {groomName}
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}