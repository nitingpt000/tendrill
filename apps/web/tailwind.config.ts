import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: "var(--bg)",
          1: "var(--bg-1)",
          2: "var(--bg-2)",
          3: "var(--bg-3)",
        },
        ink: {
          DEFAULT: "var(--ink)",
          2: "var(--ink-2)",
          3: "var(--ink-3)",
          4: "var(--ink-4)",
        },
        line: {
          DEFAULT: "var(--line)",
          2: "var(--line-2)",
        },
        orange: {
          DEFAULT: "var(--orange)",
          2: "var(--orange-2)",
          soft: "var(--orange-soft)",
          line: "var(--orange-line)",
        },
        blueAccent: {
          DEFAULT: "var(--blue)",
          soft: "var(--blue-soft)",
        },
        greenAccent: {
          DEFAULT: "var(--green)",
          soft: "var(--green-soft)",
        },
        redAccent: "var(--red)",
        yellowAccent: "var(--yellow)",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui"],
        mono: ["var(--font-jetbrains-mono)", "ui-monospace", "Menlo"],
      },
      borderRadius: {
        sm: "var(--r-sm)",
        DEFAULT: "var(--r)",
        lg: "var(--r-lg)",
      },
    },
  },
  plugins: [],
};

export default config;
