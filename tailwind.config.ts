import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#08090A",
        panel: "#0E0F11",
        hair: "rgba(255,255,255,0.07)",
        mute: "#8A8F98",
        accent: "#5E6AD2",
        violet: "#8B5CF6",
        mint: "#4ADE80",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      letterSpacing: { tightest: "-0.035em" },
    },
  },
  plugins: [],
} satisfies Config;
