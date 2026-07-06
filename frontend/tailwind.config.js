/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#18202f",
        muted: "#64748b",
        line: "#d9e2ec",
        mist: "#f5f7fa",
        canvas: "#eef3f8",
        surface: "#ffffff",
        ocean: "#0f766e",
        royal: "#2563eb",
        amber: "#b45309",
        rose: "#be123c",
        violet: "#6d28d9",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        panel: "0 16px 40px rgba(24, 32, 47, 0.08)",
        card: "0 12px 30px rgba(24, 32, 47, 0.07)",
        lift: "0 18px 50px rgba(24, 32, 47, 0.12)",
      },
    },
  },
  plugins: [],
};
