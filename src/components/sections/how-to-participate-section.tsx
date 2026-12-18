import { ScrollReveal } from "@/components/shared/scroll-reveal";
import { Icon } from "@/components/shared/icon";

const steps = [
  {
    step: "01",
    icon: "lucide:download",
    title: "Download & Run the Desktop App",
    description:
      "Download our Desktop package, unzip the folder, and run the application to reveal your unique entry code. (Mobile coming soon.)",
  },
  {
    step: "02",
    icon: "ri:twitter-x-fill",
    title: "Follow Us on X",
    description:
      "Follow @questorbit on X (Twitter) to stay updated on the giveaway and platform launch announcements.",
  },
  {
    step: "03",
    icon: "lucide:send",
    title: "Submit Your Details",
    description:
      "Enter your ETH wallet address and email. Winners receive $5000 ETH directly to their provided wallet within 48 hours.",
  },
  {
    step: "04",
    icon: "lucide:trophy",
    title: "Await the Draw",
    description:
      "20 winners are selected at random from all verified entries. Results announced on our official X account on Feb 28, 2027.",
  },
];

export function HowToParticipateSection() {
  return (
    <section className="relative border-t border-border bg-card py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-primary">
              How It Works
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Win in Four Simple Steps
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base text-muted-foreground sm:text-lg">
              Entering the $5000 ETH giveaway takes under 2 minutes. No fees, no
              gas costs — completely free to participate.
            </p>
          </div>
        </ScrollReveal>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((item, i) => (
            <ScrollReveal key={item.step} delay={i * 100}>
              <div className="group relative rounded-xl border border-border bg-background p-6 transition-all hover:border-primary/30 hover:shadow-md">
                {/* Step number */}
                <span className="font-heading text-5xl font-bold text-foreground/30 dark:text-foreground/20">
                  {item.step}
                </span>

                <div className="mt-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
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

                {/* Connector line (hidden on last item and mobile) */}
                {i < steps.length - 1 && (
                  <div className="absolute -right-3 top-1/2 hidden h-px w-6 bg-border lg:block" />
                )}
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
