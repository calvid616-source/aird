import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionFromCookies } from "@/lib/auth";
import { DashboardLoginForm } from "@/components/dashboard/login-form";

export const metadata: Metadata = {
  title: "Dashboard Sign In",
  description:
    "Sign in with your registered email and secret code to view your QuestOrbit giveaway dashboard.",
};

async function LoginGate({
  searchParams,
}: {
  searchParams: Promise<{ expired?: string }>;
}) {
  const params = await searchParams;
  if (params.expired !== "1") {
    const session = await getSessionFromCookies();
    if (session) {
      redirect("/dashboard");
    }
  }

  return <DashboardLoginForm />;
}

export default function DashboardLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ expired?: string }>;
}) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 pt-24 pb-16 sm:px-6 lg:px-8">
      {/* Subtle corporate ambient background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-1/4 left-1/2 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-primary/10 blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 h-[300px] w-[300px] rounded-full bg-chart-2/8 blur-[100px]" />
      </div>

      <div className="relative z-10 flex w-full justify-center">
        <Suspense
          fallback={
            <div className="h-[460px] w-full max-w-md animate-pulse rounded-2xl border border-border bg-card/60" />
          }
        >
          <LoginGate searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}
