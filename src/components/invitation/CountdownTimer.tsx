"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { getCountdown} from "../../lib/utils";
import type { CountdownValues } from "../../lib/types";

interface CountdownTimerProps {
  targetDate: string;
}

/**
 * Countdown displayed as four "cards" — inspired by departure boards.
 * Each number gets a subtle flip effect on change.
 * When the date has passed, shows a gentle "Hari Bahagia Telah Tiba" message.
 */
export default function CountdownTimer({ targetDate }: CountdownTimerProps) {
  const [countdown, setCountdown] = useState<CountdownValues>(
    getCountdown(targetDate)
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown(getCountdown(targetDate));
    }, 1000);
    return () => clearInterval(interval);
  }, [targetDate]);

  if (countdown.isPast) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-center py-8"
      >
        <p className="font-display text-2xl text-sage italic">
          Hari Bahagia Telah Tiba
        </p>
      </motion.div>
    );
  }

  const units = [
    { label: "Hari", value: countdown.days },
    { label: "Jam", value: countdown.hours },
    { label: "Menit", value: countdown.minutes },
    { label: "Detik", value: countdown.seconds },
  ];

  return (
    <div className="flex items-center justify-center gap-3 md:gap-5">
      {units.map((unit) => (
        <div key={unit.label} className="flex flex-col items-center">
          <div
            className="relative w-16 h-16 md:w-20 md:h-20 flex items-center justify-center
                        rounded-2xl bg-white shadow-sm border border-sage/10"
          >
            <motion.span
              key={unit.value}
              initial={{ rotateX: -90, opacity: 0 }}
              animate={{ rotateX: 0, opacity: 1 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="font-display text-2xl md:text-3xl text-charcoal"
            >
              {String(unit.value).padStart(2, "0")}
            </motion.span>
          </div>
          <span className="mt-2 font-body text-[10px] md:text-xs uppercase tracking-wider text-charcoal/50">
            {unit.label}
          </span>
        </div>
      ))}
    </div>
  );
}