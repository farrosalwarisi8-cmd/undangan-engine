"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface MusicToggleProps {
  musicUrl: string;
}

/**
 * Floating music toggle button, bottom-right corner.
 * Auto-plays when envelope is opened (user interaction satisfies browser autoplay policy).
 * Visualized as a small pulsing disc with a note icon.
 */
export default function MusicToggle({ musicUrl }: MusicToggleProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  useEffect(() => {
    if (!musicUrl) return;
    audioRef.current = new Audio(musicUrl);
    audioRef.current.loop = true;
    audioRef.current.volume = 0.4;

    return () => {
      audioRef.current?.pause();
      audioRef.current = null;
    };
  }, [musicUrl]);

  // Auto-play on first render (the envelope click counts as user gesture)
  useEffect(() => {
    if (!hasInteracted && audioRef.current) {
      audioRef.current
        .play()
        .then(() => {
          setIsPlaying(true);
          setHasInteracted(true);
        })
        .catch(() => {
          // Autoplay blocked, user must click
        });
    }
  }, [hasInteracted]);

  const toggle = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
    setHasInteracted(true);
  };

  if (!musicUrl) return null;

  return (
    <motion.button
      onClick={toggle}
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ delay: 0.5, type: "spring" }}
      className={`fixed bottom-6 right-6 z-40 w-12 h-12 rounded-full
                  flex items-center justify-center
                  shadow-lg transition-colors duration-300
                  ${isPlaying ? "bg-sage text-white" : "bg-white text-sage border border-sage/20"}`}
      aria-label={isPlaying ? "Matikan musik" : "Nyalakan musik"}
    >
      <AnimatePresence mode="wait">
        {isPlaying ? (
          <motion.span
            key="playing"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            className="text-lg"
          >
            ♪
          </motion.span>
        ) : (
          <motion.span
            key="paused"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            className="text-lg opacity-50"
          >
            ♪
          </motion.span>
        )}
      </AnimatePresence>
      {isPlaying && (
        <motion.div
          className="absolute inset-0 rounded-full border-2 border-sage/30"
          animate={{ scale: [1, 1.4], opacity: [0.5, 0] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
        />
      )}
    </motion.button>
  );
}