/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Geist", "Space Grotesk", "system-ui", "sans-serif"],
        display: ["Syne", "Space Grotesk", "sans-serif"],
        grotesk: ["Space Grotesk", "Geist", "sans-serif"],
      },
      colors: {
        void: "#07050f",
        surface: "#100c1f",
        neon: "#c481ff",
        violetGlow: "#7c3aed",
        cyanGlow: "#38bdf8",
      },
    },
  },
  plugins: [],
};
