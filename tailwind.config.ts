import type { Config } from "tailwindcss"
import animate from "tailwindcss-animate"

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}", "./lib/**/*.{js,ts}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#09090a",
          900: "#0f0f11",
          850: "#141416",
          800: "#1b1b1e",
          700: "#26262a",
        },
        bone: "#ecebe6",
        muted: "#8d8c86",
        accent: {
          DEFAULT: "#c8f53c",
          dim: "#9cc22a",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      keyframes: {
        blink: { "0%, 50%": { opacity: "1" }, "50.01%, 100%": { opacity: "0" } },
        marquee: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } },
      },
      animation: {
        blink: "blink 1s steps(1) infinite",
        marquee: "marquee 40s linear infinite",
      },
    },
  },
  plugins: [animate],
}

export default config
