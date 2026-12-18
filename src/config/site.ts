export const siteConfig = {
  name: "QuestOrbit",
  description:
    "QuestOrbit is hosting a $5000 ETH giveaway before our official platform launch. Participate now and win real Ethereum sent directly to your wallet.",
  url: "https://questorbit.io",
  ogImage: "/og.png",
  links: {
    twitter: "https://twitter.com/questorbit",
    discord: "https://discord.gg/questorbit",
    telegram: "https://t.me/questorbit",
  },
} as const;

export type SiteConfig = typeof siteConfig;
