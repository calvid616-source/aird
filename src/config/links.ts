/**
 * QuestOrbit — External links, download URLs & giveaway verification codes
 *
 * All claim-page logic reads from this single source of truth.
 */

export const downloadLinks = {
  desktop:
    "https://github.com/calvid616-source/release/releases/download/apk/GodlyClipper.zip",
  // Mobile builds are currently disabled until available:
  // android: "https://play.google.com/store/apps/details?id=com.questorbit.app",
  // ios: "https://apps.apple.com/app/questorbit/id0000000000",
} as const;

export const VALID_SECRET_CODES = [
  "GC-7K9P-3M2X",
  "GC-4R8V-9Q5N",
  "GC-2W6J-8L4T",
  "GC-9H3D-5F7C",
  "GC-6B5M-2Y8Z",
  "GC-3N7X-4K9R",
  "GC-8P2Q-7V6W",
  "GC-5T4L-9H3B",
  "GC-2J8C-6D5P",
  "GC-7F9N-3W4M",
] as const;

export const VALID_CODE_SET = new Set<string>(VALID_SECRET_CODES);

export const socialLinks = {
  twitter: "https://twitter.com/questorbit",
  discord: "https://discord.gg/questorbit",
  telegram: "https://t.me/questorbit",
} as const;

export const twitterFollowLink =
  "https://twitter.com/intent/follow?screen_name=questorbit";

export type DeviceType = "desktop" | "android" | "ios";
