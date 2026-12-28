import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    // Colours come from the Blender renders: graphite, bone, steel, and the rust of the Mars Yard.
    colors: {
      transparent: "transparent",
      current: "currentColor",
      white: "#ffffff",
      paper: "#f4f5f6",
      ink: "#16181c",
      muted: "#575c65",
      rule: "#d3d6da",
      stone: { DEFAULT: "#e6e8eb", deep: "#c6cad0" },
      rust: { DEFAULT: "#b0410f", dark: "#8a300a", light: "#f08a55" },
    },
    extend: {
      fontFamily: { sans: ['"Commissioner Variable"', "system-ui", "sans-serif"] },
      maxWidth: { page: "84rem", prose: "38rem" },
    },
  },
} satisfies Config;
