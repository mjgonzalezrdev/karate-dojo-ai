import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dojo: {
          bg: "#0f0f10",        // negro/zinc base
          panel: "#18181b",     // zinc-900
          border: "#27272a",    // zinc-800
          slate: "#334155",     // slate-700
          accent: "#dc2626",    // rojo dojo
          accentHover: "#b91c1c",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
