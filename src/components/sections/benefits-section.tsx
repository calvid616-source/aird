import { ScrollReveal } from "@/components/shared/scroll-reveal";
import { Icon } from "@/components/shared/icon";

const benefits = [
  {
    icon: "lucide:zap",
    title: "Win $5000 ETH",
    description:
      "Real Ethereum — not tokens, not points. 20 winners receive $5000 ETH sent directly to their provided wallets within 48 hours of the draw.",
  },
  {
    icon: "lucide:circle-dollar-sign",
    title: "Zero Fees to Enter",
    description:
      "No gas fees, no entry costs, no hidden charges. Participating in the QuestOrbit giveaway is completely free.",
  },
  {
    icon: "lucide:shield-check",
    title: "Verified & Transparent",
    description:
      "Winner selection is performed via a verifiable random draw and publicly announced on our official X account.",
  },
  {
    icon: "lucide:rocket",
    title: "Early Platform Access",
    description:
      "All entrants receive priority early access to the QuestOrbit energy trading platform when we launch — before the general public.",
  },
  {
    icon: "lucide:lock",
    title: "Your Data Is Secure",
    description:
      "Your ETH wallet address and email are stored securely and never shared with third parties. Used only for prize delivery.",
  },
  {
    icon: "lucide:globe",
    title: "Open Worldwide",
    description:
      "Participation is open to eligible entrants worldwide. No geographic restrictions — if you can run the app, you can enter.",
  },
];

export function BenefitsSection() {
  return (
    <section className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-primary">
              Why Enter
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Why Enter the QuestOrbit Giveaway?
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base text-muted-foreground sm:text-lg">
              More than a prize — it&apos;s your first step into the decentralized
              energy economy.
            </p>
          </div>
        </ScrollReveal>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {benefits.map((item, i) => (
            <ScrollReveal key={item.title} delay={i * 80}>
              <div className="group rounded-xl border border-border bg-card p-6 transition-all hover:border-primary/30 hover:shadow-md">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 transition-colors group-hover:bg-primary/15">
                  <Icon
                    icon={item.icon}
                    width={24}
                    className="text-primary"
                  />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
