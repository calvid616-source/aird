"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/shared/icon";
import { cn } from "cn";
import { toast } from "sonner";

export function DashboardLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [secretCode, setSecretCode] = useState("");
  const [showCode, setShowCode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    const trimmedCode = secretCode.trim().toUpperCase();

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!trimmedCode) {
      setError("Please enter your secret code.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmedEmail,
          secretCode: trimmedCode,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        ok?: boolean;
      };

      if (!response.ok) {
        const message =
          data.error || "Unable to sign in. Please verify your credentials.";
        setError(message);
        toast.error(message);
        setSubmitting(false);
        return;
      }

      toast.success("Signed in successfully.");
      router.replace("/dashboard");
      router.refresh();
    } catch {
      const message = "Network error. Please check your connection and try again.";
      setError(message);
      toast.error(message);
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-md">
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-xl shadow-black/5 dark:shadow-black/30">
        {/* Subtle corporate top accent line */}
        <div className="h-1 w-full bg-gradient-to-r from-primary via-primary/80 to-chart-2" />

        <div className="p-7 sm:p-9">
          {/* Header */}
          <div className="mb-7">
            <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
              <Icon icon="lucide:shield-check" width={22} />
            </div>
            <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground">
              Participant Sign In
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              Enter the email address and secret code used during your giveaway
              entry to access your dashboard.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            {/* Email */}
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
              >
                Email Address
              </label>
              <div className="relative">
                <Icon
                  icon="lucide:mail"
                  width={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
                />
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="you@company.com"
                  className="h-11 w-full rounded-lg border border-input bg-background pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground/70 transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>

            {/* Secret Code */}
            <div>
              <label
                htmlFor="login-secret-code"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
              >
                Secret Code
              </label>
              <div className="relative">
                <Icon
                  icon="lucide:key-round"
                  width={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
                />
                <input
                  id="login-secret-code"
                  name="secretCode"
                  type={showCode ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={secretCode}
                  onChange={(e) => {
                    setSecretCode(e.target.value.toUpperCase());
                    if (error) setError(null);
                  }}
                  placeholder="GC-XXXX-XXXX"
                  className={cn(
                    "h-11 w-full rounded-lg border border-input bg-background pl-10 pr-11 text-sm text-foreground placeholder:font-sans placeholder:tracking-normal placeholder:text-muted-foreground/70 transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20",
                    showCode ? "font-mono tracking-widest" : "tracking-wider"
                  )}
                />
                <button
                  type="button"
                  onClick={() => setShowCode((prev) => !prev)}
                  aria-label={showCode ? "Hide secret code" : "Show secret code"}
                  className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <Icon
                    icon={showCode ? "lucide:eye-off" : "lucide:eye"}
                    width={16}
                  />
                </button>
              </div>
            </div>

            {/* Error Alert */}
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-3 text-xs leading-relaxed text-destructive"
              >
                <Icon
                  icon="lucide:alert-circle"
                  width={15}
                  className="mt-0.5 shrink-0"
                />
                <span>{error}</span>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm shadow-primary/20 transition-all hover:opacity-90 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                  Verifying Credentials…
                </>
              ) : (
                <>
                  Sign In to Dashboard
                  <Icon icon="lucide:arrow-right" width={16} />
                </>
              )}
            </button>
          </form>

          {/* Footer */}
          <div className="mt-6 border-t border-border pt-5 text-center">
            <p className="text-xs text-muted-foreground">
              Haven&apos;t entered the giveaway yet?{" "}
              <Link
                href="/claim"
                className="font-semibold text-primary transition-colors hover:underline"
              >
                Complete your entry
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* Security note */}
      <div className="mt-5 flex items-center justify-center gap-2 text-xs text-muted-foreground">
        <Icon icon="lucide:lock" width={13} className="text-primary/80" />
        <span>Protected with encrypted session cookies</span>
      </div>
    </div>
  );
}
