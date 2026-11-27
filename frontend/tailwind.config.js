/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Colours resolve to CSS variables declared in src/index.css, so the
        // whole palette can be re-themed from one place.
        forest: "rgb(var(--brand-forest) / <alpha-value>)",
        pine: "rgb(var(--brand-pine) / <alpha-value>)",
        jade: "rgb(var(--brand-jade) / <alpha-value>)",
        lime: "rgb(var(--brand-lime) / <alpha-value>)",
        sage: "rgb(var(--brand-sage) / <alpha-value>)",
        ink: "rgb(var(--brand-ink) / <alpha-value>)",
        surface: "rgb(var(--brand-surface) / <alpha-value>)",
        line: "rgb(var(--brand-line) / <alpha-value>)",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["Sora", "Inter", "ui-sans-serif", "sans-serif"],
      },
      boxShadow: {
        soft: "0 24px 60px -32px rgba(18, 56, 43, 0.38)",
        card: "0 1px 2px rgba(18, 56, 43, 0.05), 0 16px 40px -26px rgba(18, 56, 43, 0.35)",
        ring: "0 0 0 1px rgba(18, 56, 43, 0.06)",
      },
      borderRadius: {
        "4xl": "2rem",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "pulse-ring": {
          "0%": { transform: "scale(0.92)", opacity: "0.7" },
          "70%": { transform: "scale(1.25)", opacity: "0" },
          "100%": { transform: "scale(1.25)", opacity: "0" },
        },
        scanline: {
          "0%": { transform: "translateY(-10%)" },
          "50%": { transform: "translateY(110%)" },
          "100%": { transform: "translateY(-10%)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.45s ease-out both",
        "pulse-ring": "pulse-ring 2.4s cubic-bezier(0.3, 0, 0.2, 1) infinite",
        scanline: "scanline 3s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
