/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Afacad Flux"', "system-ui", "sans-serif"],
        sans: [
          '"Instrument Sans"',
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          "sans-serif",
        ],
        mono: ['"Spline Sans Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        brand: {
          dark: "#09090b",
          gold: "#f59e0b",
        },
        macro: {
          protein: "#10b981",
          fat: "#f59e0b",
          carbs: "#38bdf8",
        },
      },
    },
  },
  plugins: [],
};
