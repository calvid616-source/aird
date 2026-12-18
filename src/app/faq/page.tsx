import type { Metadata } from "next";
import { ScrollReveal } from "@/components/shared/scroll-reveal";
import { Icon } from "@/components/shared/icon";

export const metadata: Metadata = {
  title: "FAQ — Frequently Asked Questions",
  description:
    "Find answers to common questions about the QuestOrbit $5000 ETH giveaway, entry requirements, prize delivery, and eligibility.",
};

const faqs = [
  {
    question: "What is the QuestOrbit $5000 ETH Giveaway?",
    answer:
      "QuestOrbit is giving away $5000 worth of Ethereum (ETH) to celebrate our pre-launch phase. 20 winners are selected at random from all verified entries and receive the ETH directly to their provided wallets.",
  },
  {
    question: "Is this giveaway free to enter?",
    answer:
      "Yes — completely free. There are no entry fees, no gas fees, and no purchase necessary. Simply download the app, follow us on X, submit your details, and enter your unique code.",
  },
  {
    question: "How are the 20 winners selected?",
    answer:
      "20 winners are chosen via a verifiable random draw from all valid entries received before Feb 28, 2027. The results are publicly announced on our official X account (@questorbit).",
  },
  {
    question: "When will I receive the ETH if I win?",
    answer:
      "The prize is delivered within 48 hours of the draw closing on Feb 28, 2027. ETH is sent directly to the wallet address you provided during registration.",
  },
  {
    question: "What is a valid Ethereum wallet address?",
    answer:
      "A valid ERC-20 Ethereum address starts with '0x' followed by 40 hexadecimal characters. You can get one from wallets like MetaMask, Trust Wallet, or Coinbase Wallet — no account linking required.",
  },
  {
    question: "Why do you collect my email address?",
    answer:
      "Your email is used only to contact you if you win and to send platform launch announcements. We never share your data with third parties.",
  },
  {
    question: "What is the secret code?",
    answer:
      "Download the Desktop package from Step 1, unzip the archive, and run the QuestOrbit application inside. A unique entry code (e.g. GC-XXXX-XXXX) will appear on screen to confirm your entry.",
  },
  {
    question: "What if I didn't receive a code?",
    answer:
      "Make sure you extracted the entire .zip archive first and ran the QuestOrbit application inside the unzipped folder. If you still don't see your code, contact our support team on Discord.",
  },
  {
    question: "Can Android or iPhone users enter?",
    answer:
      "Mobile builds (Android and iOS) are currently unavailable. Please open the giveaway page on a Windows or macOS desktop/laptop to download, unzip, and run the application.",
  },
  {
    question: "Is the giveaway open worldwide?",
    answer:
      "Yes — participation is open to eligible entrants worldwide, subject to your local laws and regulations regarding giveaways and cryptocurrency.",
  },
  {
    question: "When does the giveaway end?",
    answer:
      "The giveaway period runs from November 26, 2026 to February 28, 2027 at 23:59 UTC. All entries must be submitted before this deadline.",
  },
  {
    question: "How do I know QuestOrbit is legitimate?",
    answer:
      "QuestOrbit is a registered company building decentralized energy infrastructure. Follow us on X (@questorbit) for official announcements and company updates.",
  },
];

export default function FaqPage() {
  return (
    <main className="relative min-h-screen overflow-hidden pt-24 pb-20">
      {/* Background blobs */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-20 left-1/3 h-[400px] w-[400px] rounded-full bg-primary/6 blur-[100px]" />
        <div className="absolute bottom-0 right-0 h-[300px] w-[300px] rounded-full bg-chart-2/5 blur-[80px]" />
      </div>

      <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <ScrollReveal>
          <div className="mb-14 text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-primary">
              Support
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              Frequently Asked Questions
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-base text-muted-foreground sm:text-lg">
              Everything you need to know about the QuestOrbit $5000 ETH
              giveaway.
            </p>
          </div>
        </ScrollReveal>

        {/* FAQ Items */}
        <div className="space-y-4">
          {faqs.map((faq, i) => (
            <ScrollReveal key={faq.question} delay={i * 40}>
              <div className="rounded-xl border border-border bg-card p-6 transition-all hover:border-primary/30">
                <div className="flex items-start gap-4">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                    <Icon icon="lucide:help-circle" width={16} className="text-primary" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-foreground">
                      {faq.question}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>

        {/* Bottom CTA */}
        <ScrollReveal delay={200}>
          <div className="mt-14 rounded-2xl border border-primary/20 bg-primary/5 p-8 text-center">
            <h2 className="text-xl font-bold text-foreground">
              Still have questions?
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Join our Discord or reach out on X — our team typically responds
              within a few hours.
            </p>
            <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <a
                href="https://discord.gg/questorbit"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground transition-all hover:opacity-90"
              >
                <Icon icon="ri:discord-fill" width={16} />
                Join Discord
              </a>
              <a
                href="https://twitter.com/questorbit"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-card px-6 text-sm font-semibold text-foreground transition-all hover:bg-accent"
              >
                <Icon icon="ri:twitter-x-fill" width={16} />
                Follow on X
              </a>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </main>
  );
}
