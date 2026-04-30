import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./index.html",
    "./src/**/*.{ts,tsx}",
    "./node_modules/@open/ui-kit/dist/**/*.js",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--ui-background, #0B0B0C)",
        foreground: "var(--ui-foreground, #FFFFFF)",
        muted: "var(--ui-muted, #9CA3AF)",
        dim: "var(--ui-dim, #4B5563)",
        accent: "var(--ui-accent, #6B7A90)",
        border: "var(--ui-border, rgba(255, 255, 255, 0.1))",
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      animation: {
        "fade-in": "fadeIn 0.7s ease-out forwards",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
