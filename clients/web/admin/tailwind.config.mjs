/** @type {import('tailwindcss').Config} */
export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      // Tokens live in app/globals.css. Use these names, never raw hex values.
      colors: {
        ink: "var(--ink)",
        body: "var(--body)",
        muted: "var(--muted)",
        line: { DEFAULT: "var(--line)", strong: "var(--line-strong)" },
        surface: "var(--surface)",
        canvas: "var(--canvas)",
        mist: "var(--mist)",
        action: { DEFAULT: "var(--action)", hover: "var(--action-hover)" },
        live: { DEFAULT: "var(--live)", soft: "var(--live-soft)" },
        attention: {
          DEFAULT: "var(--attention)",
          soft: "var(--attention-soft)",
          ink: "var(--attention-ink)",
        },
        off: { DEFAULT: "var(--off)", soft: "var(--off-soft)" },
        danger: { DEFAULT: "var(--danger)", soft: "var(--danger-soft)" },
      },
      borderRadius: { control: "var(--radius-control)", panel: "var(--radius-panel)" },
      fontFamily: { display: ["var(--font-display)", "var(--font-body)", "sans-serif"] },
      fontSize: {
        page: ["30px", { lineHeight: "1.15", letterSpacing: "-0.02em", fontWeight: "650" }],
        section: ["19px", { lineHeight: "1.3", letterSpacing: "-0.01em", fontWeight: "600" }],
        small: ["13.5px", { lineHeight: "1.45" }],
      },
    },
  },
  plugins: [],
};
