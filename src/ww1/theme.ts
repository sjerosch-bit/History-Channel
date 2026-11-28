import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Oswald (Google Fonts, SIL Open Font License), bundled locally in public/fonts
// so renders don't depend on reaching Google at render time.
export const FONT = "Oswald";
loadFont({
  family: FONT,
  url: staticFile("fonts/Oswald-latin.woff2"),
  weight: "200 700",
  format: "woff2",
});

export const C = {
  bg: "#000000",
  white: "#F2F2F2",
  dim: "rgba(242,242,242,0.28)",
  faint: "rgba(242,242,242,0.12)",
  red: "#E5322D",
  yellow: "#F5C542",
  gas: "#B9D24A",
} as const;

export const GLOW = "drop-shadow(0 0 6px rgba(255,255,255,0.35))";
export const RED_GLOW = "drop-shadow(0 0 10px rgba(229,50,45,0.7))";
