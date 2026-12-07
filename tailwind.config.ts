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
        background: "#F7F9FB",
        surface: "#FFFFFF",
        "surface-subtle": "#F2F4F6",
        "teal-tint": "#F0FDFA",
        "teal-tint-alt": "#E6F4F1",
        border: "#E2E8F0",
        primary: {
          DEFAULT: "#0F766E",
          hover: "#0B5F59",
          "on-tint": "#005C55",
        },
        "text-primary": "#0F172A",
        "text-body": "#191C1E",
        "text-secondary": "#475569",
        success: "#16A34A",
        warning: "#D97706",
        error: {
          DEFAULT: "#BA1A1A",
          tint: "#FFDAD6",
        },
      },
      fontFamily: {
        headline: ["var(--font-plus-jakarta)", "sans-serif"],
        body: ["var(--font-inter)", "sans-serif"],
      },
      borderRadius: {
        control: "10px",
        card: "12px",
        chip: "8px",
      },
      boxShadow: {
        soft: "0 4px 16px rgba(15, 23, 42, 0.06)",
      },
    },
  },
  plugins: [],
};

export default config;
