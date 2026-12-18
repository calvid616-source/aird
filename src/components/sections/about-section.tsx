import Image from "next/image";
import { ScrollReveal } from "@/components/shared/scroll-reveal";
import { Icon } from "@/components/shared/icon";

const features = [
  {
    icon: "lucide:sun",
    title: "Distributed Solar Coordination",
    description:
      "Manage and optimize rooftop solar installations across the grid, enabling prosumers to generate and trade clean energy at scale.",
  },
  {
    icon: "lucide:battery-charging",
    title: "Battery Storage Networks",
    description:
      "Coordinate residential and commercial battery systems to balance demand, store surplus energy, and stabilize local grids.",
  },
  {
    icon: "lucide:arrow-left-right",
    title: "Peer-to-Peer Energy Trading",
    description:
      "Enable direct energy transactions between producers and consumers — no middleman, transparent pricing, all on-chain.",
  },
  {
    icon: "lucide:grid-3x3",
    title: "Grid Capacity Management",
    description:
      "Real-time monitoring and intelligent load balancing for distributed energy resources across micro-grid networks.",
  },
];

export function AboutSection() {
  return (
    <section className="relative border-t border-border bg-card py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-16 lg:grid-cols-2">
          {/* Left — Image */}
          <ScrollReveal direction="left">
            <div className="relative overflow-hidden rounded-2xl">
              <Image
                src="/images/AirdropAlert-blogs.webp"
                alt="QuestOrbit energy platform dashboard"
                width={800}
                height={600}
                className="h-auto w-full rounded-2xl object-cover"
              />
            </div>
          </ScrollReveal>

          {/* Right — Content */}
          <div>
            <ScrollReveal>
              <p className="text-sm font-semibold uppercase tracking-wider text-primary">
                About QuestOrbit
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Decentralizing Energy for Everyone
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
                Inspired by platforms like Powerledger and Daylight, QuestOrbit
                is building blockchain-powered infrastructure to coordinate
                distributed energy resources. Our mission is to put energy
                ownership back in the hands of communities.
              </p>
            </ScrollReveal>

            <div className="mt-10 grid gap-6 sm:grid-cols-2">
              {features.map((feature, i) => (
                <ScrollReveal key={feature.title} delay={i * 100}>
                  <div className="space-y-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                      <Icon
                        icon={feature.icon}
                        width={20}
                        className="text-primary"
                      />
                    </div>
                    <h3 className="text-sm font-semibold text-foreground">
                      {feature.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {feature.description}
                    </p>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
