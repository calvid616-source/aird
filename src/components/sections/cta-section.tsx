import Link from "next/link";
import { ScrollReveal } from "@/components/shared/scroll-reveal";

export function CtaSection() {
  return (
    <section className="relative border-t border-border bg-card py-20 sm:py-28">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-primary/5 via-transparent to-transparent" />

      <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
        <ScrollReveal>
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            Ready to Win $5000 ETH?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-muted-foreground sm:text-lg">
            The giveaway window is limited. Enter now, follow us on X, and you
            could win $5000 ETH delivered straight to your wallet — completely
            free to participate.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/claim"
              className="inline-flex h-12 w-full items-center justify-center rounded-lg bg-primary px-8 text-base font-semibold text-primary-foreground transition-all hover:opacity-90 active:scale-[0.98] sm:w-auto"
            >
              Enter Giveaway Now
            </Link>
            <Link
              href="/faq"
              className="inline-flex h-12 w-full items-center justify-center rounded-lg border border-border bg-background px-8 text-base font-semibold text-foreground transition-all hover:bg-accent active:scale-[0.98] sm:w-auto"
            >
              View FAQ
            </Link>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
