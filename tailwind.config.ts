import type { Config } from "tailwindcss"
import animate from "tailwindcss-animate"

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}", "./lib/**/*.{js,ts}"],
  theme: {
    extend: {
      colors: {
        paper: "#f2f2ee",
        night: "#0b0a0d",
        card: "#141317",
        pink: "#ff3d81",
        ink: {
          DEFAULT: "#111111",
          950: "#09090a",
          900: "#0f0f11",
          850: "#141416",
          800: "#1b1b1e",
          700: "#26262a",
        },
        bone: "#ecebe6",
        muted: "#8d8c86",
        accent: {
          DEFAULT: "#ff6a2b",
          dim: "#e0501a",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
        display: ["var(--font-display)", "Impact", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      keyframes: {
        blink: { "0%, 50%": { opacity: "1" }, "50.01%, 100%": { opacity: "0" } },
        marquee: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } },
        "orb-morph": {
          "0%, 100%": { borderRadius: "42% 58% 55% 45% / 48% 42% 58% 52%", transform: "rotate(0deg)" },
          "33%": { borderRadius: "58% 42% 40% 60% / 55% 60% 40% 45%", transform: "rotate(120deg)" },
          "66%": { borderRadius: "45% 55% 62% 38% / 40% 52% 48% 60%", transform: "rotate(240deg)" },
        },
        "orb-pulse": { "0%, 100%": { transform: "scale(1)" }, "50%": { transform: "scale(1.35)" } },
      },
      animation: {
        blink: "blink 1s steps(1) infinite",
        marquee: "marquee 40s linear infinite",
        "orb-morph": "orb-morph 7s ease-in-out infinite",
        "orb-pulse": "orb-pulse 0.9s ease-in-out infinite",
      },
    },
  },
  plugins: [animate],
}

export default config
