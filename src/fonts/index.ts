import { Plus_Jakarta_Sans, Space_Grotesk, DM_Sans } from "next/font/google";

/**
 * Primary body font — Plus Jakarta Sans
 * Clean, highly legible, modern corporate feel.
 * Weights: 400 (regular), 500 (medium), 600 (semibold), 700 (bold)
 */
export const fontSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

/**
 * Display / heading font — Space Grotesk
 * Sharp, structured, tech-forward presence for headlines and hero sections.
 * Weights: 500 (medium), 600 (semibold), 700 (bold)
 */
export const fontHeading = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
  weight: ["500", "600", "700"],
});

/**
 * Accent / UI font — DM Sans
 * Geometric, neutral, works well for navigation, badges, and UI chrome.
 * Weights: 400 (regular), 500 (medium), 700 (bold)
 */
export const fontAccent = DM_Sans({
  subsets: ["latin"],
  variable: "--font-accent",
  display: "swap",
  weight: ["400", "500", "700"],
});
