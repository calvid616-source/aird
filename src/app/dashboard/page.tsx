import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Icon } from "@/components/shared/icon";
import { DashboardClient } from "@/components/dashboard/dashboard-client";
import { siteConfig } from "@/config/site";
import { getSessionFromCookies } from "@/lib/auth";
import { getDashboardData } from "@/lib/dashboard-data";

export const metadata: Metadata = {
  title: "Participant Dashboard",
  description:
    "View your QuestOrbit giveaway entry status, pending ETH allocation, entry date, and referral link.",
};

async function DashboardContent() {
  const session = await getSessionFromCookies();
  if (!session) {
    redirect("/dashboard/login");
  }

  const result = await getDashboardData(session);

  if (!result.configured) {
    return (
      <div className="mx-auto max-w-2xl rounded-xl border border-amber-500/30 bg-card p-8 shadow-xs">
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
          <Icon icon="lucide:database" width={22} />
        </div>
        <h1 className="font-heading text-xl font-bold text-foreground">
          Supabase Configuration Required
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Add{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
            NEXT_PUBLIC_SUPABASE_URL
          </code>{" "}
          and{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
            SUPABASE_SERVICE_ROLE_KEY
          </code>{" "}
          to{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
            .env.local
          </code>{" "}
          and restart the server.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/dashboard/login?expired=1"
            className="inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            Back to Sign In
          </Link>
          <Link
            href="/claim"
            className="inline-flex h-10 items-center rounded-lg border border-border bg-background px-4 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go to Giveaway Page
          </Link>
        </div>
      </div>
    );
  }

  if (result.error) {
    return (
      <div className="mx-auto max-w-2xl rounded-xl border border-destructive/30 bg-card p-8 shadow-xs">
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
          <Icon icon="lucide:alert-triangle" width={22} />
        </div>
        <h1 className="font-heading text-xl font-bold text-foreground">
          Unable to Load Dashboard
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">{result.error}</p>
        <div className="mt-6">
          <Link
            href="/dashboard/login?expired=1"
            className="inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            Sign In Again
          </Link>
        </div>
      </div>
    );
  }

  if (!result.entry) {
    redirect("/dashboard/login?expired=1");
  }

  return <DashboardClient entry={result.entry} siteUrl={siteConfig.url} />;
}

function DashboardSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="flex items-center justify-between border-b border-border pb-6">
        <div className="space-y-2">
          <div className="h-5 w-36 rounded-full bg-muted" />
          <div className="h-8 w-64 rounded-lg bg-muted" />
          <div className="h-4 w-80 max-w-full rounded bg-muted" />
        </div>
        <div className="h-9 w-28 rounded-lg bg-muted" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-32 rounded-xl border border-border bg-card/60"
          />
        ))}
      </div>
      <div className="h-40 rounded-xl border border-border bg-card/60" />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="h-72 rounded-xl border border-border bg-card/60 lg:col-span-2" />
        <div className="h-72 rounded-xl border border-border bg-card/60" />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <main className="relative min-h-screen overflow-hidden pt-24 pb-20">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 right-1/4 h-[400px] w-[400px] rounded-full bg-primary/6 blur-[120px]" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Suspense fallback={<DashboardSkeleton />}>
          <DashboardContent />
        </Suspense>
      </div>
    </main>
  );
}
