import Image from "next/image";
import { ScrollReveal } from "@/components/shared/scroll-reveal";
import { Icon } from "@/components/shared/icon";

const stats = [
  { value: "12+", label: "Countries", icon: "lucide:globe" },
  { value: "45+", label: "Team Members", icon: "lucide:users" },
  { value: "3", label: "Years in Energy", icon: "lucide:calendar" },
  { value: "$8M", label: "Raised", icon: "lucide:trending-up" },
];

export function TeamSection() {
  return (
    <section className="relative border-t border-border bg-card py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-16 lg:grid-cols-2">
          {/* Left — Content */}
          <div>
            <ScrollReveal>
              <p className="text-sm font-semibold uppercase tracking-wider text-primary">
                Who We Are
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Built by Energy and Blockchain Experts
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
                QuestOrbit was founded by a cross-disciplinary team of energy
                engineers, blockchain architects, and sustainability leaders.
                With backgrounds spanning renewable energy infrastructure,
                distributed ledger technology, and grid operations, our team is
                purpose-built to bring decentralized energy coordination to
                market.
              </p>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
                We operate from offices across Europe, North America, and
                Southeast Asia — working with utility providers, grid operators,
                and prosumer communities to design the next generation of energy
                networks.
              </p>
            </ScrollReveal>

            {/* Stats grid */}
            <ScrollReveal delay={200}>
              <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
                {stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl border border-border bg-background p-4 text-center"
                  >
                    <div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                      <Icon
                        icon={stat.icon}
                        width={18}
                        className="text-primary"
                      />
                    </div>
                    <p className="font-heading text-xl font-bold text-foreground">
                      {stat.value}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </ScrollReveal>
          </div>

          {/* Right — Image */}
          <ScrollReveal direction="right" delay={100}>
            <div className="relative overflow-hidden rounded-2xl">
              <Image
                src="/images/team-office.jpg"
                alt="QuestOrbit team collaborating in a modern office"
                width={800}
                height={534}
                className="h-auto w-full rounded-2xl object-cover"
              />
              {/* Overlay badge */}
              <div className="absolute bottom-4 left-4 right-4 rounded-xl border border-white/10 bg-background/80 p-4 backdrop-blur-md sm:left-auto sm:right-4 sm:w-72">
                <p className="text-sm font-semibold text-foreground">
                  Our Mission
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  To democratize energy ownership by connecting producers and
                  consumers through transparent, on-chain infrastructure.
                </p>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
