import type { Metadata } from "next";
import { ClaimForm } from "@/components/sections/claim-form";
import { ScrollReveal } from "@/components/shared/scroll-reveal";
import { CountdownTimer } from "@/components/shared/countdown-timer";

export const metadata: Metadata = {
  title: "Enter $5000 ETH Giveaway",
  description:
    "Complete four simple steps to enter the QuestOrbit $5000 ETH giveaway. Free to enter — 20 winners selected at random.",
};

const GIVEAWAY_DEADLINE = "2027-02-28T23:59:59Z";

export default function ClaimPage() {
  return (
    <main className="relative min-h-screen overflow-hidden pt-20 pb-20">
      {/* ── Background decoration ── */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 left-1/4 h-[500px] w-[500px] rounded-full bg-primary/8 blur-[120px]" />
        <div className="absolute top-1/3 right-0 h-[400px] w-[400px] rounded-full bg-chart-2/6 blur-[100px]" />
        <div className="absolute bottom-0 left-0 h-[300px] w-[300px] rounded-full bg-chart-5/5 blur-[80px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* ── Page header ── */}
        <ScrollReveal>
          <div className="mb-14 text-center">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-green-500" />
              </span>
              <span className="text-xs font-semibold text-primary">
                Giveaway Live — Ends Feb 28, 2027
              </span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              Enter the{" "}
              <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                $5000 ETH Giveaway
              </span>
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-base text-muted-foreground sm:text-lg">
              Complete four simple steps to verify your entry and secure your
              chance to win the $5000 ETH prize. Free to enter — no purchase
              necessary.
            </p>

            {/* Countdown inline */}
            <div className="mt-8 flex justify-center">
              <CountdownTimer targetDate={GIVEAWAY_DEADLINE} />
            </div>

            {/* Stats row */}
            <div className="mx-auto mt-8 grid max-w-lg grid-cols-3 gap-4">
              {[
                { value: "$5000", label: "ETH Prize" },
                { value: "20", label: "Winners" },
                { value: "48h", label: "Delivery" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-border bg-card/60 backdrop-blur-sm px-4 py-3"
                >
                  <p className="font-heading text-lg font-bold text-foreground sm:text-xl">
                    {stat.value}
                  </p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>

        {/* ── Claim Form ── */}
        <ClaimForm />
      </div>
    </main>
  );
}
