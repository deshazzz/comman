import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#006C35",
          50: "#e6f4ec",
          100: "#c0e2cd",
          200: "#96ceac",
          300: "#6bba8b",
          400: "#4cab73",
          500: "#2d9c5b",
          600: "#248c4f",
          700: "#1a7942",
          800: "#116734",
          900: "#006C35",
        },
        gold: {
          DEFAULT: "#B8860B",
          light: "#DAA520",
        },
      },
      fontFamily: {
        arabic: ["var(--font-noto-arabic)", "sans-serif"],
        sans: ["var(--font-geist-sans)", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
