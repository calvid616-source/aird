import Link from "next/link";
import Image from "next/image";
import { ScrollReveal } from "@/components/shared/scroll-reveal";
import { CountdownTimer } from "@/components/shared/countdown-timer";

/** Giveaway: Nov 26 2026 → Feb 28 2027 */
const GIVEAWAY_DEADLINE = "2027-02-28T23:59:59Z";

export function HeroSection() {
  return (
    <section className="relative flex min-h-screen items-center overflow-hidden pt-16">
      {/* Subtle gradient background */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
      <div className="pointer-events-none absolute -top-40 right-0 h-[500px] w-[500px] rounded-full bg-primary/5 blur-3xl" />

      <div className="relative mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          {/* Left – Copy */}
          <div className="max-w-2xl">
            <ScrollReveal>
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-green-500" />
                </span>
                <span className="text-xs font-medium text-muted-foreground">
                  🎁 $5000 ETH Giveaway — Ends Feb 28, 2027
                </span>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={100}>
              <h1 className="text-4xl font-bold leading-[1.1] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
                Powering the Future of{" "}
                <span className="text-primary">Decentralized Energy</span>
              </h1>
            </ScrollReveal>

            <ScrollReveal delay={200}>
              <p className="mt-6 text-lg leading-relaxed text-muted-foreground sm:text-xl">
                QuestOrbit is building the infrastructure for distributed energy
                coordination — rooftop solar, battery storage, and peer-to-peer
                energy trading. Enter our $5000 ETH giveaway before our platform
                launch.
              </p>
            </ScrollReveal>

            <ScrollReveal delay={300}>
              <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                <Link
                  href="/claim"
                  className="inline-flex h-12 items-center justify-center rounded-lg bg-primary px-8 text-base font-semibold text-primary-foreground transition-all hover:opacity-90 active:scale-[0.98]"
                >
                  Enter Giveaway
                </Link>
                <Link
                  href="/faq"
                  className="inline-flex h-12 items-center justify-center rounded-lg border border-border bg-card px-8 text-base font-semibold text-foreground transition-all hover:bg-accent active:scale-[0.98]"
                >
                  Learn More
                </Link>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={400}>
              <div className="mt-10">
                <p className="mb-3 text-sm font-medium text-muted-foreground">
                  Giveaway closes in
                </p>
                <CountdownTimer targetDate={GIVEAWAY_DEADLINE} />
              </div>
            </ScrollReveal>
          </div>

          {/* Right – Visual */}
          <ScrollReveal delay={300} direction="right">
            <div className="relative mx-auto max-w-xs sm:max-w-sm lg:max-w-md">
              <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-2 shadow-xl">
                <Image
                  src="/images/crypto-airdrops-airdropalert-app.webp"
                  alt="QuestOrbit giveaway platform preview"
                  width={360}
                  height={640}
                  className="h-auto w-full max-h-[480px] rounded-xl object-contain"
                  priority
                />
              </div>
              {/* Floating badge */}
              <div className="absolute -bottom-4 -left-4 rounded-xl border border-border bg-card p-4 shadow-lg sm:-bottom-6 sm:-left-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <span className="text-lg">⚡</span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      $5000 ETH
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Total Giveaway Prize
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
