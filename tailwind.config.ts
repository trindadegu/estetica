import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cream: "#faf6f1",
        blush: { 50: "#fdf3f0", 100: "#fae4dc", 200: "#f3c9bb", 300: "#e8a48d", 500: "#c2704e", 600: "#a85a3a", 700: "#8a4630" },
        cocoa: { 700: "#5b4034", 800: "#42302a", 900: "#2e211d" },
        sage: { 100: "#e7ede4", 600: "#5f7563" },
      },
      fontFamily: {
        display: ["Georgia", "'Times New Roman'", "serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      boxShadow: { soft: "0 20px 50px -20px rgba(66,48,42,.35)" },
    },
  },
  plugins: [],
} satisfies Config;
