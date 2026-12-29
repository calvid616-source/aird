"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Icon } from "@/components/shared/icon";
import { ScrollReveal } from "@/components/shared/scroll-reveal";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  downloadLinks,
  twitterFollowLink,
  VALID_CODE_SET,
  type DeviceType,
} from "@/config/links";
import { cn } from "cn";
import { toast } from "sonner";

const devices: {
  id: DeviceType;
  label: string;
  icon: string;
  desc: string;
  available: boolean;
}[] = [
  {
    id: "desktop",
    label: "Desktop",
    icon: "lucide:laptop",
    desc: "Windows / macOS",
    available: true,
  },
  {
    id: "android",
    label: "Android",
    icon: "ri:android-fill",
    desc: "APK download",
    available: true,
  },
  {
    id: "ios",
    label: "iPhone / iOS",
    icon: "ri:apple-fill",
    desc: "Unavailable on mobile",
    available: false,
  },
];

const installSteps = [
  {
    step: "1",
    title: "Download the archive",
    detail: "Click Download for Desktop above to get the package from Mega.",
  },
  {
    step: "2",
    title: "Unzip the downloaded file",
    detail:
      "Open your Downloads folder, right-click the .zip archive and select Extract All (Windows) or double-click to unzip (macOS).",
  },
  {
    step: "3",
    title: "Open & run the application",
    detail:
      "Open the extracted folder, find the Godlyclipper.exe application inside, and double-click to launch it.",
  },
  {
    step: "4",
    title: "Copy your secret code",
    detail:
      "Once the application opens, copy the secret code displayed on screen and paste it in Step 4.",
  },
];

const androidInstallSteps = [
  {
    step: "1",
    title: "Download the APK",
    detail: "Tap Download for Android above to download the QuestOrbit APK.",
  },
  {
    step: "2",
    title: "Install the app",
    detail:
      "Open the downloaded APK and allow installation from this source if Android asks.",
  },
  {
    step: "3",
    title: "Open QuestOrbit",
    detail:
      "Launch QuestOrbit from your app drawer or home screen.",
  },
  {
    step: "4",
    title: "Copy your secret code",
    detail:
      "Copy the secret code displayed in the app and paste it in Step 4.",
  },
];

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

const subscribeNoop = () => () => {};

function getReferredBySnapshot(): string | null {
  const ref = new URLSearchParams(window.location.search)
    .get("ref")
    ?.trim()
    .toUpperCase();
  return ref && /^QO-[A-Z0-9]{6}$/.test(ref) ? ref : null;
}

export function ClaimForm() {
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
  const [activeStep, setActiveStep] = useState(1);

  const [device, setDevice] = useState<DeviceType>("desktop");
  const [followedTwitter, setFollowedTwitter] = useState(false);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [noCodeDialogOpen, setNoCodeDialogOpen] = useState(false);
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);
  const [alreadyEntered, setAlreadyEntered] = useState(false);
  const [referralCode, setReferralCode] = useState<string | null>(null);

  const referredBy = useSyncExternalStore(
    subscribeNoop,
    getReferredBySnapshot,
    () => null
  );

  function completeStep(n: number) {
    setCompletedSteps((prev) => {
      const next = new Set(prev);
      next.add(n);
      return next;
    });
    if (n < 4) setActiveStep(n + 1);
  }

  function handleDeviceSelect(d: DeviceType, available: boolean) {
    if (!available) {
      toast.info(
        "iPhone/iOS builds are not available yet. Android and Desktop builds are available.",
        { duration: 6000 }
      );
      return;
    }
    setDevice(d);
  }

  function handleDownload() {
    if (device === "ios") {
      toast.info("iPhone/iOS builds are not available yet.");
      return;
    }
    const link = downloadLinks[device];
    window.open(link, "_blank", "noopener,noreferrer");
    completeStep(1);
    toast.success(
      device === "android"
        ? "Android APK download opened — install the app and grab your secret code."
        : "Desktop download opened — unzip the file, run the application, and grab your secret code."
    );
  }

  function handleFollowTwitter() {
    window.open(twitterFollowLink, "_blank", "noopener,noreferrer");
    setFollowedTwitter(true);
    completeStep(2);
    toast.success("Thanks for following @questorbit!");
  }

  function handleSaveDetails() {
    if (!isValidEmail(email)) {
      toast.error("Please enter a valid email address.");
      return;
    }
    completeStep(3);
    toast.success("Email saved — now enter your secret code.");
  }

  function handleCodeChange(value: string) {
    setCode(value.toUpperCase());
    if (codeError) setCodeError(null);
  }

  async function handleClaim() {
    const normalized = code.trim().toUpperCase();
    if (!normalized) {
      const msg = "Please enter the secret code from the QuestOrbit application.";
      setCodeError(msg);
      toast.error(msg);
      return;
    }

    if (!VALID_CODE_SET.has(normalized)) {
      const msg =
        "Invalid secret code. That code does not match any issued QuestOrbit code — please install or run the app to verify your code.";
      setCodeError(msg);
      toast.error("Incorrect secret code. Please check your code and try again.");
      return;
    }

    if (!isValidEmail(email)) {
      toast.error("Please enter a valid email address in Step 3.");
      setActiveStep(3);
      return;
    }

    setCodeError(null);
    setSubmitting(true);

    try {
      const response = await fetch("/api/giveaway/enter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          secretCode: normalized,
          referredBy: referredBy ?? undefined,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        message?: string;
        alreadyEntered?: boolean;
        entry?: { referral_code?: string };
      };

      if (!response.ok) {
        const msg =
          data.error || "Unable to submit your entry right now. Please try again.";
        setCodeError(msg);
        toast.error(msg);
        setSubmitting(false);
        return;
      }

      if (data.entry?.referral_code) {
        setReferralCode(data.entry.referral_code);
      }

      const isExistingRecord = Boolean(data.alreadyEntered);
      setAlreadyEntered(isExistingRecord);
      setSubmitting(false);
      completeStep(4);
      setSuccessDialogOpen(true);

      if (isExistingRecord) {
        toast.info(
          data.message ||
            "Your record already exists for this email and secret code. You've been signed in to your dashboard.",
          { duration: 8000 }
        );
      } else {
        toast.success(
          "Code verified & entry saved! You can now track your status in the dashboard.",
          { duration: 8000 }
        );
      }
    } catch {
      const msg = "Network error while saving your entry. Please try again.";
      setCodeError(msg);
      toast.error(msg);
      setSubmitting(false);
    }
  }

  const prereqStepsDone =
    completedSteps.has(1) && completedSteps.has(2) && completedSteps.has(3);

  const steps = [
    { n: 1, title: "Download App", icon: "lucide:download" },
    { n: 2, title: "Follow Us", icon: "ri:twitter-x-fill" },
    { n: 3, title: "Your Details", icon: "lucide:user" },
    { n: 4, title: "Enter Giveaway", icon: "lucide:gift" },
  ];

  return (
    <>
      <div className="grid gap-8 lg:grid-cols-[280px_1fr] lg:gap-12">
        {/* ─── Left sidebar — Progress tracker ─── */}
        <ScrollReveal direction="left">
          <div className="rounded-2xl border border-border bg-gradient-to-b from-card to-card/50 p-6 lg:sticky lg:top-24">
            <h3 className="mb-1 text-sm font-semibold text-foreground">
              Your Progress
            </h3>
            <p className="mb-6 text-xs text-muted-foreground">
              Complete all steps to enter
            </p>

            <div className="space-y-1">
              {steps.map((step) => {
                const done = completedSteps.has(step.n);
                const active = activeStep === step.n;
                return (
                  <button
                    key={step.n}
                    type="button"
                    onClick={() => setActiveStep(step.n)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-all",
                      active && "bg-primary/10",
                      !active && "hover:bg-accent/50"
                    )}
                  >
                    <div
                      className={cn(
                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all",
                        done && "bg-green-500/15 text-green-500",
                        active && !done && "bg-primary text-primary-foreground",
                        !active && !done && "bg-muted text-muted-foreground"
                      )}
                    >
                      {done ? <Icon icon="lucide:check" width={14} /> : step.n}
                    </div>
                    <div>
                      <p
                        className={cn(
                          "text-sm font-medium",
                          active || done
                            ? "text-foreground"
                            : "text-muted-foreground"
                        )}
                      >
                        {step.title}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Progress bar */}
            <div className="mt-6 space-y-2">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Progress</span>
                <span>{completedSteps.size}/4</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-primary to-primary/70 transition-all duration-500"
                  style={{ width: `${(completedSteps.size / 4) * 100}%` }}
                />
              </div>
            </div>

            {/* Quick info */}
            <div className="mt-6 rounded-xl border border-primary/10 bg-primary/5 p-4">
              <div className="flex items-start gap-2">
                <Icon
                  icon="lucide:info"
                  width={16}
                  className="mt-0.5 shrink-0 text-primary"
                />
                <p className="text-xs leading-relaxed text-muted-foreground">
                  All steps are verified. Your $5000 ETH entry will be recorded
                  securely. 20 winners receive ETH within 48h of the draw on Feb
                  28, 2027.
                </p>
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* ─── Right — Step content ─── */}
        <div className="space-y-6">
          {/* ─── Step 1 ─── */}
          <div className={cn(activeStep !== 1 && "hidden")}>
            <ScrollReveal>
              <StepCard
                number={1}
                title="Download & Run the QuestOrbit App"
                subtitle="Choose Desktop or Android to download the app and reveal your secret code"
                icon="lucide:download"
                done={completedSteps.has(1)}
              >
                <div className="grid gap-3 sm:grid-cols-3">
                  {devices.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      disabled={!d.available}
                      aria-disabled={!d.available}
                      onClick={() => handleDeviceSelect(d.id, d.available)}
                      className={cn(
                        "group relative flex flex-col items-center gap-3 rounded-xl border p-5 transition-all",
                        !d.available &&
                          "cursor-not-allowed border-border/60 bg-muted/40 opacity-60",
                        d.available &&
                          device === d.id &&
                          "border-primary bg-primary/5 shadow-md shadow-primary/5",
                        d.available &&
                          device !== d.id &&
                          "border-border bg-card hover:border-primary/40 hover:shadow-sm"
                      )}
                    >
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
                          d.available
                            ? "bg-green-500/15 text-green-600 dark:text-green-400"
                            : "bg-muted text-muted-foreground"
                        )}
                      >
                        {d.available ? "Available" : "Coming Soon"}
                      </span>

                      <div
                        className={cn(
                          "flex h-12 w-12 items-center justify-center rounded-xl transition-colors",
                          !d.available
                            ? "bg-muted text-muted-foreground"
                            : device === d.id
                            ? "bg-primary/15 text-primary"
                            : "bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary"
                        )}
                      >
                        <Icon icon={d.icon} width={24} />
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-semibold text-foreground">
                          {d.label}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {d.desc}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>

                {/* Mobile notice */}
                <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
                  <Icon
                    icon="lucide:monitor"
                    width={18}
                    className="mt-0.5 shrink-0 text-amber-500"
                  />
                  <p className="text-xs leading-relaxed text-amber-700 dark:text-amber-400">
                    <strong>Android and Desktop are available.</strong> iPhone/iOS
                    support is coming soon.
                  </p>
                </div>

                {/* Download CTA */}
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-md shadow-primary/20 transition-all hover:opacity-90 hover:shadow-lg hover:shadow-primary/30 active:scale-[0.98]"
                  >
                    <Icon icon="lucide:download" width={16} />
                    {device === "android"
                      ? "Download for Android"
                      : "Download for Desktop"}
                  </button>
                  {completedSteps.has(1) && (
                    <button
                      type="button"
                      onClick={() => setActiveStep(2)}
                      className="inline-flex h-11 items-center gap-2 rounded-lg border border-border bg-card px-5 text-sm font-medium text-foreground transition-colors hover:bg-accent"
                    >
                      Continue to Step 2
                      <Icon icon="lucide:arrow-right" width={15} />
                    </button>
                  )}
                </div>

                {/* Unzip & Run instructions */}
                <div className="mt-6 rounded-xl border border-border bg-background/70 p-5">
                  <div className="mb-3 flex items-center gap-2">
                    <Icon
                      icon="lucide:folder-archive"
                      width={16}
                      className="text-primary"
                    />
                    <h4 className="text-sm font-semibold text-foreground">
                      {device === "android"
                        ? "How to install and run the Android app"
                        : "How to unzip and run the application"}
                    </h4>
                  </div>
                  <ol className="space-y-3">
                    {(device === "android" ? androidInstallSteps : installSteps).map((item) => (
                      <li key={item.step} className="flex items-start gap-3">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-[11px] font-bold text-primary">
                          {item.step}
                        </span>
                        <div className="text-xs leading-relaxed">
                          <span className="font-semibold text-foreground">
                            {item.title}:{" "}
                          </span>
                          <span className="text-muted-foreground">
                            {item.detail}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              </StepCard>
            </ScrollReveal>
          </div>

          {/* ─── Step 2 ─── */}
          <div className={cn(activeStep !== 2 && "hidden")}>
            <ScrollReveal>
              <StepCard
                number={2}
                title="Follow QuestOrbit on X"
                subtitle="Stay updated with giveaway announcements and launch milestones"
                icon="ri:twitter-x-fill"
                done={completedSteps.has(2)}
              >
                <div className="flex flex-col items-start gap-4">
                  <div className="flex w-full items-center gap-4 rounded-xl border border-border bg-gradient-to-r from-card to-accent/30 p-5">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-foreground text-background">
                      <Icon icon="ri:twitter-x-fill" width={24} />
                    </div>
                    <div>
                      <p className="text-base font-semibold text-foreground">
                        @questorbit
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Official QuestOrbit account
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleFollowTwitter}
                    className={cn(
                      "inline-flex h-11 items-center gap-2 rounded-lg px-6 text-sm font-semibold transition-all active:scale-[0.98]",
                      followedTwitter
                        ? "border border-green-500/30 bg-green-500/10 text-green-600 dark:text-green-400"
                        : "bg-foreground text-background shadow-md hover:opacity-90"
                    )}
                  >
                    <Icon
                      icon={
                        followedTwitter ? "lucide:check" : "ri:twitter-x-fill"
                      }
                      width={16}
                    />
                    {followedTwitter
                      ? "Following — Step Complete"
                      : "Follow @questorbit"}
                  </button>
                </div>
              </StepCard>
            </ScrollReveal>
          </div>

          {/* ─── Step 3 ─── */}
          <div className={cn(activeStep !== 3 && "hidden")}>
            <ScrollReveal>
              <StepCard
                number={3}
                title="Enter Your Details"
                subtitle="Provide your email address for giveaway notifications and dashboard access"
                icon="lucide:user"
                done={completedSteps.has(3)}
              >
                <div className="space-y-5">
                  <div>
                    <label
                      htmlFor="email"
                      className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-foreground"
                    >
                      <Icon
                        icon="lucide:mail"
                        width={14}
                        className="text-primary"
                      />
                      Email Address
                    </label>
                    <input
                      id="email"
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="h-11 w-full rounded-lg border border-input bg-card px-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                    <p className="mt-1.5 flex items-center gap-1 text-xs text-muted-foreground">
                      <Icon icon="lucide:shield-check" width={12} />
                      Used only for giveaway winner notifications — never spam.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleSaveDetails}
                    className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-md shadow-primary/20 transition-all hover:opacity-90 hover:shadow-lg hover:shadow-primary/30 active:scale-[0.98]"
                  >
                    <Icon icon="lucide:check" width={16} />
                    Save &amp; Continue
                  </button>
                </div>
              </StepCard>
            </ScrollReveal>
          </div>

          {/* ─── Step 4 ─── */}
          <div className={cn(activeStep !== 4 && "hidden")}>
            <ScrollReveal>
              <StepCard
                number={4}
                title="Enter Your Secret Code"
                subtitle="Install or launch the app, then enter the secret code shown on screen"
                icon="lucide:gift"
                done={completedSteps.has(4)}
              >
                <div className="space-y-5">
                  <div>
                    <label
                      htmlFor="code"
                      className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-foreground"
                    >
                      <Icon
                        icon="lucide:key-round"
                        width={14}
                        className="text-primary"
                      />
                      Secret Code
                    </label>
                    <input
                      id="code"
                      type="text"
                      placeholder="e.g. GC-XXXX-XXXX"
                      value={code}
                      onChange={(e) => handleCodeChange(e.target.value)}
                      aria-invalid={!!codeError}
                      className={cn(
                        "h-11 w-full rounded-lg border bg-card px-4 font-mono text-sm tracking-widest text-foreground placeholder:font-sans placeholder:tracking-normal placeholder:text-muted-foreground focus:outline-none focus:ring-2",
                        codeError
                          ? "border-destructive focus:border-destructive focus:ring-destructive/20"
                          : "border-input focus:border-primary focus:ring-primary/20"
                      )}
                    />
                    {codeError && (
                      <div className="mt-2 flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-xs text-destructive">
                        <Icon
                          icon="lucide:x-circle"
                          width={15}
                          className="mt-0.5 shrink-0"
                        />
                        <span>{codeError}</span>
                      </div>
                    )}
                    {completedSteps.has(4) && !codeError && alreadyEntered && (
                      <div className="mt-2 flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2.5 text-xs text-amber-700 dark:text-amber-400">
                        <Icon
                          icon="lucide:info"
                          width={15}
                          className="mt-0.5 shrink-0"
                        />
                        <span>
                          Your record already exists for this email and secret
                          code. We signed you back in —{" "}
                          <Link
                            href="/dashboard"
                            className="font-semibold underline underline-offset-2"
                          >
                            view your dashboard
                          </Link>
                          .
                        </span>
                      </div>
                    )}
                    {completedSteps.has(4) && !codeError && !alreadyEntered && (
                      <div className="mt-2 flex items-start gap-2 rounded-lg border border-green-500/30 bg-green-500/10 px-3 py-2.5 text-xs text-green-600 dark:text-green-400">
                        <Icon
                          icon="lucide:check-circle-2"
                          width={15}
                          className="mt-0.5 shrink-0"
                        />
                        <span>
                          Secret code verified! Your $5000 ETH giveaway entry is
                          confirmed.
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <button
                      type="button"
                      onClick={handleClaim}
                      disabled={
                        !prereqStepsDone ||
                        !code.trim() ||
                        submitting ||
                        completedSteps.has(4)
                      }
                      className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-primary to-primary/80 px-8 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/25 transition-all hover:shadow-xl hover:shadow-primary/30 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40 disabled:shadow-none"
                    >
                      {submitting ? (
                        <>
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                          Verifying Code…
                        </>
                      ) : completedSteps.has(4) ? (
                        <>
                          <Icon
                            icon={alreadyEntered ? "lucide:info" : "lucide:check-circle"}
                            width={18}
                          />
                          {alreadyEntered ? "Record Already Exists" : "Entry Confirmed"}
                        </>
                      ) : (
                        <>
                          <Icon icon="lucide:rocket" width={18} />
                          Submit Entry
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setNoCodeDialogOpen(true)}
                      className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-border bg-card px-6 text-sm font-medium text-muted-foreground transition-all hover:bg-accent hover:text-foreground active:scale-[0.98]"
                    >
                      <Icon icon="lucide:help-circle" width={16} />
                      I didn&apos;t get a code
                    </button>
                  </div>

                  {!prereqStepsDone && (
                    <div className="flex items-start gap-2 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3">
                      <Icon
                        icon="lucide:alert-circle"
                        width={16}
                        className="mt-0.5 shrink-0 text-amber-500"
                      />
                      <p className="text-xs text-amber-600 dark:text-amber-400">
                        Complete steps 1–3 to unlock the submit button.
                      </p>
                    </div>
                  )}
                </div>
              </StepCard>
            </ScrollReveal>
          </div>
        </div>
      </div>

      {/* ─── Dialog: Didn't get a code ─── */}
      <Dialog open={noCodeDialogOpen} onOpenChange={setNoCodeDialogOpen}>
        <DialogContent className="sm:max-w-md p-6">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Icon
                icon="lucide:help-circle"
                width={18}
                className="text-primary"
              />
              Where to find your secret code
            </DialogTitle>
            <DialogDescription className="pt-1">
              Your secret code is displayed inside the QuestOrbit application.
              Follow these quick steps if you don&apos;t see it yet:
            </DialogDescription>
          </DialogHeader>

          <ol className="space-y-2.5 text-xs text-muted-foreground">
            <li className="flex gap-2">
              <span className="font-bold text-foreground">1.</span>
              <span>
                Download the Desktop package or Android APK from Step 1.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="font-bold text-foreground">2.</span>
              <span>
                Unzip / extract the downloaded{" "}
                <code className="rounded bg-muted px-1 py-0.5 text-foreground">
                  .zip
                </code>{" "}
                archive completely before running.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="font-bold text-foreground">3.</span>
              <span>
                Open the extracted folder, double-click the application to
                launch it, and wait a moment for your{" "}
                <code className="rounded bg-muted px-1 py-0.5 text-foreground">
                  GC-XXXX-XXXX
                </code>{" "}
                code to appear.
              </span>
            </li>
          </ol>

          <DialogFooter className="mt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setNoCodeDialogOpen(false);
                setActiveStep(1);
              }}
            >
              Go to Download Step
            </Button>
            <Button
              type="button"
              onClick={() => setNoCodeDialogOpen(false)}
            >
              Got it
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ─── Dialog: Entry confirmed ─── */}
      <Dialog open={successDialogOpen} onOpenChange={setSuccessDialogOpen}>
        <DialogContent className="sm:max-w-md p-6">
          <DialogHeader>
            <div
              className={cn(
                "mb-2 flex h-12 w-12 items-center justify-center rounded-full",
                alreadyEntered
                  ? "bg-amber-500/15 text-amber-500"
                  : "bg-green-500/15 text-green-500"
              )}
            >
              <Icon
                icon={alreadyEntered ? "lucide:info" : "lucide:check-circle-2"}
                width={26}
              />
            </div>
            <DialogTitle className="text-lg">
              {alreadyEntered
                ? "Your Entry Already Exists"
                : "You're Entered in the $5000 ETH Giveaway!"}
            </DialogTitle>
            <DialogDescription>
              {alreadyEntered
                ? "We found an existing giveaway record for this email and secret code. You've been signed back in — head to your dashboard to check your status and referral link."
                : "Your secret code was verified and your entry has been recorded for the Feb 28, 2027 draw."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2 rounded-xl border border-border bg-muted/40 p-4 text-xs">
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Verified Code</span>
              <span className="font-mono font-semibold text-foreground">
                {code.trim().toUpperCase()}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Email</span>
              <span className="truncate text-foreground max-w-[200px]">
                {email.trim()}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Payout Wallet</span>
              <span className="text-muted-foreground">
                Connect on dashboard (Feb 28, 2027)
              </span>
            </div>
            {referralCode && (
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Referral Code</span>
                <span className="font-mono font-semibold text-primary">
                  {referralCode}
                </span>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setSuccessDialogOpen(false)}
            >
              Close
            </Button>
            <Link
              href="/dashboard"
              className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Go to Dashboard
              <Icon icon="lucide:arrow-right" width={14} />
            </Link>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Step Card                                                          */
/* ------------------------------------------------------------------ */

function StepCard({
  number,
  title,
  subtitle,
  icon,
  done,
  children,
}: {
  number: number;
  title: string;
  subtitle: string;
  icon: string;
  done: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border bg-gradient-to-br from-card via-card to-accent/20 p-6 sm:p-8",
        done ? "border-green-500/30" : "border-border"
      )}
    >
      {/* Decorative glow */}
      <div className="pointer-events-none absolute -right-20 -top-20 h-40 w-40 rounded-full bg-primary/5 blur-3xl" />

      {/* Header */}
      <div className="relative mb-6 flex items-start gap-4">
        <div
          className={cn(
            "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl",
            done ? "bg-green-500/15 text-green-500" : "bg-primary/10 text-primary"
          )}
        >
          <Icon icon={done ? "lucide:check-circle" : icon} width={22} />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              Step {number}
            </span>
            {done && (
              <span className="rounded-full bg-green-500/15 px-2 py-0.5 text-[10px] font-bold uppercase text-green-500">
                Complete
              </span>
            )}
          </div>
          <h3 className="mt-1 text-xl font-bold text-foreground">{title}</h3>
          <p className="mt-0.5 text-sm text-muted-foreground">{subtitle}</p>
        </div>
      </div>

      {/* Content */}
      <div className="relative">{children}</div>
    </div>
  );
}
