import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        sage: {
          DEFAULT: "#7C8B6F",
          light: "#A3B095",
          dark: "#5A664F",
        },
        ivory: {
          DEFAULT: "#F5F0EB",
          dark: "#E8E0D8",
        },
        charcoal: {
          DEFAULT: "#2D2D2D",
          light: "#4A4A4A",
        },
        blush: {
          DEFAULT: "#D4A0A0",
          light: "#E8C4C4",
          dark: "#B07878",
        },
        gold: {
          DEFAULT: "#B8965A",
          light: "#D4B87A",
        },
        offwhite: "#FEFDFB",
      },
      fontFamily: {
        display: ["Playfair Display", "Georgia", "serif"],
        body: ["Plus Jakarta Sans", "system-ui", "sans-serif"],
      },
      // Custom easing for envelope animation
      transitionTimingFunction: {
        "envelope": "cubic-bezier(0.34, 1.56, 0.64, 1)",
      },
      keyframes: {
        "float-gentle": {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
        "pulse-soft": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.7" },
        },
      },
      animation: {
        "float-gentle": "float-gentle 4s ease-in-out infinite",
        "pulse-soft": "pulse-soft 2s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;