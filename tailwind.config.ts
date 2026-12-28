import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    // Colours come from the Mars Yard map: paper, slope shadow, low ground, planned route, waypoint signs.
    colors: {
      transparent: "transparent",
      current: "currentColor",
      paper: "#ffffff",
      ink: "#1b2b40",
      muted: "#52627a",
      rule: "#cbd4d6",
      sage: { DEFAULT: "#e6ede3", deep: "#c3d3c4" },
      route: { DEFAULT: "#c1172f", dark: "#94101f" },
      sign: { DEFAULT: "#ffd32a", dark: "#f0bf00" },
    },
    extend: {
      fontFamily: { sans: ['"Commissioner Variable"', "system-ui", "sans-serif"] },
      maxWidth: { page: "84rem", prose: "38rem" },
    },
  },
} satisfies Config;
