"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/shared/icon";
import {
  formatCurrency,
  formatEntryDate,
  type GiveawayEntryPublic,
  type GiveawayStatus,
} from "@/lib/giveaway";
import { cn } from "cn";
import { toast } from "sonner";

interface DashboardClientProps {
  entry: GiveawayEntryPublic;
  siteUrl: string;
}

const STATUS_CONFIG: Record<
  GiveawayStatus,
  {
    badgeClass: string;
    dotClass: string;
    summary: string;
    stage: 1 | 2 | 3;
  }
> = {
  Pending: {
    badgeClass:
      "border-amber-500/25 bg-amber-500/10 text-amber-600 dark:text-amber-400",
    dotClass: "bg-amber-500",
    summary: "Entry recorded and awaiting draw verification",
    stage: 1,
  },
  "Under Review": {
    badgeClass:
      "border-blue-500/25 bg-blue-500/10 text-blue-600 dark:text-blue-400",
    dotClass: "bg-blue-500",
    summary: "Submission is currently being reviewed by our team",
    stage: 2,
  },
  Verified: {
    badgeClass:
      "border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    dotClass: "bg-emerald-500",
    summary: "Verified and eligible for the Feb 28, 2027 draw",
    stage: 2,
  },
  Winner: {
    badgeClass:
      "border-primary/30 bg-primary/10 text-primary",
    dotClass: "bg-primary",
    summary: "Selected winner — prize payout queued",
    stage: 3,
  },
  Paid: {
    badgeClass:
      "border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    dotClass: "bg-emerald-500",
    summary: "Prize allocation successfully disbursed",
    stage: 3,
  },
};

const TIMELINE_STEPS = [
  {
    stage: 1,
    title: "Entry Recorded",
    detail: "Email & secret code verified in registry",
  },
  {
    stage: 2,
    title: "Verification & Draw",
    detail: "Scheduled draw on February 28, 2027",
  },
  {
    stage: 3,
    title: "Prize Disbursement",
    detail: "ETH delivered within 48h of confirmation",
  },
] as const;

const PAYOUT_UNLOCK_ISO = "2027-02-28T23:59:59Z";
const PAYOUT_UNLOCK_LABEL = "Feb 28, 2027";

const WALLET_PROVIDERS = [
  {
    id: "metamask",
    name: "MetaMask",
    subtitle: "Browser & Mobile",
    icon: "logos:metamask-icon",
  },
  {
    id: "walletconnect",
    name: "WalletConnect",
    subtitle: "300+ Wallets",
    icon: "lucide:qr-code",
  },
  {
    id: "coinbase",
    name: "Coinbase Wallet",
    subtitle: "Self-Custody",
    icon: "lucide:shield",
  },
] as const;

interface UnlockCountdown {
  unlocked: boolean;
  days: number;
  hours: number;
  minutes: number;
}

function getUnlockCountdown(): UnlockCountdown {
  const diff = new Date(PAYOUT_UNLOCK_ISO).getTime() - Date.now();
  if (diff <= 0) {
    return { unlocked: true, days: 0, hours: 0, minutes: 0 };
  }
  return {
    unlocked: false,
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
  };
}

const subscribeNoop = () => () => {};

export function DashboardClient({ entry, siteUrl }: DashboardClientProps) {
  const router = useRouter();
  const origin = useSyncExternalStore(
    subscribeNoop,
    () => window.location.origin,
    () => siteUrl
  );
  const [copiedRef, setCopiedRef] = useState(false);
  const [copiedWallet, setCopiedWallet] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [unlockState, setUnlockState] = useState<UnlockCountdown | null>(null);

  useEffect(() => {
    const update = () => setUnlockState(getUnlockCountdown());
    update();
    const id = window.setInterval(update, 60_000);
    return () => window.clearInterval(id);
  }, []);

  const isWalletUnlocked = unlockState?.unlocked ?? false;

  const referralLink = `${origin.replace(/\/$/, "")}/claim?ref=${encodeURIComponent(
    entry.referral_code
  )}`;
  const statusMeta = STATUS_CONFIG[entry.status] ?? STATUS_CONFIG.Pending;
  const formattedPending = formatCurrency(entry.pending_amount);
  const formattedDate = formatEntryDate(entry.created_at);
  const shortRefId = entry.id.slice(0, 8).toUpperCase();

  async function copyToClipboard(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      toast.error(`Unable to copy ${label}. Please copy it manually.`);
      return false;
    }
  }

  async function handleCopyReferral() {
    const ok = await copyToClipboard(referralLink, "referral link");
    if (!ok) return;
    setCopiedRef(true);
    toast.success("Referral link copied to clipboard.");
    setTimeout(() => setCopiedRef(false), 2200);
  }

  async function handleCopyWallet() {
    if (!entry.wallet_address) return;
    const ok = await copyToClipboard(entry.wallet_address, "wallet address");
    if (!ok) return;
    setCopiedWallet(true);
    toast.success("Wallet address copied.");
    setTimeout(() => setCopiedWallet(false), 2000);
  }

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      toast.success("Signed out.");
      router.replace("/dashboard/login");
      router.refresh();
    } catch {
      toast.error("Failed to sign out. Please try again.");
      setSigningOut(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* ─── Header Row ─── */}
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Reference ID: <span className="font-mono text-foreground">{shortRefId}</span>
          </div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Giveaway Dashboard
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Overview of your entry status, pending allocation, and referral link.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-center">
          <button
            type="button"
            onClick={() => router.refresh()}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3.5 text-xs font-medium text-foreground transition-colors hover:bg-accent"
          >
            <Icon icon="lucide:refresh-cw" width={14} />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3.5 text-xs font-medium text-muted-foreground transition-colors hover:border-destructive/30 hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
          >
            <Icon icon="lucide:log-out" width={14} />
            {signingOut ? "Signing Out…" : "Sign Out"}
          </button>
        </div>
      </div>

      {/* ─── Primary KPI Grid ─── */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Status Card */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Giveaway Status
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted text-foreground">
              <Icon icon="lucide:activity" width={16} />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold",
                statusMeta.badgeClass
              )}
            >
              <span className={cn("h-1.5 w-1.5 rounded-full", statusMeta.dotClass)} />
              {entry.status}
            </span>
          </div>
          <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground">
            {statusMeta.summary}
          </p>
        </div>

        {/* Pending Amount Card */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Pending Amount
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Icon icon="lucide:wallet" width={16} />
            </div>
          </div>
          <p className="mt-3 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {formattedPending}
          </p>
          <p className="mt-1.5 text-xs text-muted-foreground">
            {entry.status === "Paid"
              ? "Disbursement completed"
              : "ETH allocation pending draw"}
          </p>
        </div>

        {/* Email Card */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Account Email
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted text-foreground">
              <Icon icon="lucide:mail" width={16} />
            </div>
          </div>
          <p
            className="mt-3 truncate text-sm font-semibold text-foreground"
            title={entry.email}
          >
            {entry.email}
          </p>
          <div className="mt-2 inline-flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400">
            <Icon icon="lucide:badge-check" width={13} />
            <span>Registered participant</span>
          </div>
        </div>

        {/* Entry Date Card */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Date Entered
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted text-foreground">
              <Icon icon="lucide:calendar" width={16} />
            </div>
          </div>
          <p className="mt-3 text-sm font-semibold text-foreground">
            {formattedDate}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Draw date: Feb 28, 2027
          </p>
        </div>
      </div>

      {/* ─── Connect Payout Wallet Card ─── */}
      <section className="relative overflow-hidden rounded-xl border border-border bg-card shadow-xs">
        <div className="pointer-events-none absolute -right-24 -top-24 h-56 w-56 rounded-full bg-primary/5 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-4 border-b border-border px-6 py-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 text-primary">
              <Icon icon="lucide:wallet" width={18} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-heading text-base font-semibold text-foreground">
                  Connect Payout Wallet
                </h2>
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold",
                    isWalletUnlocked
                      ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                      : "border-amber-500/25 bg-amber-500/10 text-amber-600 dark:text-amber-400"
                  )}
                >
                  <Icon
                    icon={isWalletUnlocked ? "lucide:unlock" : "lucide:lock"}
                    width={11}
                  />
                  {isWalletUnlocked
                    ? "Open Now"
                    : `Locked until ${PAYOUT_UNLOCK_LABEL}`}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {entry.wallet_address
                  ? "A payout wallet is already on file. Updating it will be available on distribution day."
                  : `Link your Ethereum wallet on distribution day (${PAYOUT_UNLOCK_LABEL}) to receive your prize payout.`}
              </p>
            </div>
          </div>

          {!isWalletUnlocked && unlockState && (
            <div className="flex items-center gap-2 self-start rounded-lg border border-border bg-muted/40 px-3 py-2 sm:self-center">
              <Icon
                icon="lucide:clock"
                width={14}
                className="shrink-0 text-amber-500"
              />
              <div className="flex items-baseline gap-1.5 font-mono text-xs font-semibold text-foreground">
                <span>{unlockState.days}d</span>
                <span className="text-muted-foreground">:</span>
                <span>{String(unlockState.hours).padStart(2, "0")}h</span>
                <span className="text-muted-foreground">:</span>
                <span>{String(unlockState.minutes).padStart(2, "0")}m</span>
              </div>
              <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                left
              </span>
            </div>
          )}
        </div>

        <div className="relative space-y-5 px-6 py-5">
          {/* Wallet Provider Tiles (disabled until payout date) */}
          <div className="grid gap-3 sm:grid-cols-3">
            {WALLET_PROVIDERS.map((provider) => (
              <button
                key={provider.id}
                type="button"
                disabled={!isWalletUnlocked}
                aria-disabled={!isWalletUnlocked}
                className={cn(
                  "group relative flex items-center justify-between gap-3 rounded-xl border p-4 text-left transition-all",
                  isWalletUnlocked
                    ? "border-border bg-background hover:border-primary/40 hover:bg-accent/40"
                    : "cursor-not-allowed border-border/70 bg-muted/30 opacity-65"
                )}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-card",
                      !isWalletUnlocked && "grayscale"
                    )}
                  >
                    <Icon icon={provider.icon} width={20} />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {provider.name}
                    </p>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {provider.subtitle}
                    </p>
                  </div>
                </div>
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                  <Icon
                    icon={isWalletUnlocked ? "lucide:chevron-right" : "lucide:lock"}
                    width={13}
                  />
                </div>
              </button>
            ))}
          </div>

          {/* Primary Action Bar + Security Note */}
          <div className="flex flex-col justify-between gap-4 rounded-xl border border-border/80 bg-muted/30 p-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-2.5 text-xs text-muted-foreground">
              <Icon
                icon="lucide:shield-check"
                width={15}
                className="mt-0.5 shrink-0 text-primary"
              />
              <p className="leading-relaxed">
                Your entry is safely reserved without a wallet. We&apos;ll notify{" "}
                <span className="font-medium text-foreground">{entry.email}</span>{" "}
                as soon as wallet connection opens on {PAYOUT_UNLOCK_LABEL}.
              </p>
            </div>

            <button
              type="button"
              disabled={!isWalletUnlocked}
              aria-disabled={!isWalletUnlocked}
              className={cn(
                "inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg px-5 text-xs font-semibold transition-all sm:text-sm",
                isWalletUnlocked
                  ? "bg-primary text-primary-foreground shadow-sm hover:opacity-90 active:scale-[0.98]"
                  : "cursor-not-allowed border border-border bg-muted text-muted-foreground"
              )}
            >
              <Icon
                icon={isWalletUnlocked ? "lucide:wallet" : "lucide:lock"}
                width={15}
              />
              {isWalletUnlocked
                ? "Connect Wallet"
                : `Unlocks ${PAYOUT_UNLOCK_LABEL}`}
            </button>
          </div>
        </div>
      </section>

      {/* ─── Referral Card ─── */}
      <section className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
        <div className="flex flex-col justify-between gap-4 border-b border-border px-6 py-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Icon icon="lucide:share-2" width={18} />
            </div>
            <div>
              <h2 className="font-heading text-base font-semibold text-foreground">
                Referral Link
              </h2>
              <p className="text-xs text-muted-foreground">
                Share your unique link to invite others to the QuestOrbit giveaway.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-center">
            <div className="rounded-lg border border-border bg-muted/50 px-3 py-1.5 text-center">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Referrals
              </p>
              <p className="font-heading text-base font-bold leading-tight text-foreground">
                {entry.referral_count}
              </p>
            </div>
            <div className="rounded-lg border border-primary/20 bg-primary/5 px-3 py-1.5 text-center">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-primary/80">
                Your Code
              </p>
              <p className="font-mono text-sm font-bold leading-tight text-primary">
                {entry.referral_code}
              </p>
            </div>
          </div>
        </div>

        <div className="px-6 py-5">
          <label
            htmlFor="referral-link-input"
            className="mb-2 block text-xs font-medium text-muted-foreground"
          >
            Shareable Link
          </label>
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <div className="relative flex-1">
              <Icon
                icon="lucide:link"
                width={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <input
                id="referral-link-input"
                type="text"
                readOnly
                value={referralLink}
                onFocus={(e) => e.currentTarget.select()}
                className="h-11 w-full rounded-lg border border-input bg-muted/40 pl-10 pr-4 font-mono text-xs text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 sm:text-sm"
              />
            </div>
            <button
              type="button"
              onClick={handleCopyReferral}
              className={cn(
                "inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold transition-all active:scale-[0.98]",
                copiedRef
                  ? "bg-emerald-600 text-white"
                  : "bg-primary text-primary-foreground hover:opacity-90"
              )}
            >
              <Icon
                icon={copiedRef ? "lucide:check" : "lucide:copy"}
                width={16}
              />
              {copiedRef ? "Copied!" : "Copy Link"}
            </button>
          </div>
        </div>
      </section>

      {/* ─── Details & Progress Grid ─── */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Entry Details Table */}
        <section className="rounded-xl border border-border bg-card shadow-xs lg:col-span-2">
          <div className="border-b border-border px-6 py-4">
            <h2 className="font-heading text-base font-semibold text-foreground">
              Entry Record
            </h2>
            <p className="text-xs text-muted-foreground">
              Verified registration information stored on file.
            </p>
          </div>
          <dl className="divide-y divide-border px-6">
            <div className="flex flex-col justify-between gap-1 py-4 sm:flex-row sm:items-center">
              <dt className="text-xs font-medium text-muted-foreground">
                Participant Email
              </dt>
              <dd className="text-sm font-medium text-foreground">{entry.email}</dd>
            </div>
            <div className="flex flex-col justify-between gap-1 py-4 sm:flex-row sm:items-center">
              <dt className="text-xs font-medium text-muted-foreground">
                Payout Wallet (ETH)
              </dt>
              <dd className="flex items-center gap-2">
                {entry.wallet_address ? (
                  <>
                    <span className="truncate font-mono text-xs text-foreground sm:text-sm max-w-[260px] sm:max-w-[320px]">
                      {entry.wallet_address}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyWallet}
                      aria-label="Copy wallet address"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                      <Icon
                        icon={copiedWallet ? "lucide:check" : "lucide:copy"}
                        width={13}
                      />
                    </button>
                  </>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/20 bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-600 dark:text-amber-400">
                    <Icon icon="lucide:clock" width={12} />
                    Connect opens {PAYOUT_UNLOCK_LABEL}
                  </span>
                )}
              </dd>
            </div>
            <div className="flex flex-col justify-between gap-1 py-4 sm:flex-row sm:items-center">
              <dt className="text-xs font-medium text-muted-foreground">
                Entry Status
              </dt>
              <dd>
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                    statusMeta.badgeClass
                  )}
                >
                  <span
                    className={cn("h-1.5 w-1.5 rounded-full", statusMeta.dotClass)}
                  />
                  {entry.status}
                </span>
              </dd>
            </div>
            <div className="flex flex-col justify-between gap-1 py-4 sm:flex-row sm:items-center">
              <dt className="text-xs font-medium text-muted-foreground">
                Pending Allocation
              </dt>
              <dd className="font-mono text-sm font-semibold text-foreground">
                {formattedPending} ETH Prize Pool
              </dd>
            </div>
            <div className="flex flex-col justify-between gap-1 py-4 sm:flex-row sm:items-center">
              <dt className="text-xs font-medium text-muted-foreground">
                Entered At
              </dt>
              <dd className="text-sm text-foreground">{formattedDate}</dd>
            </div>
            {entry.referred_by && (
              <div className="flex flex-col justify-between gap-1 py-4 sm:flex-row sm:items-center">
                <dt className="text-xs font-medium text-muted-foreground">
                  Referred By
                </dt>
                <dd className="font-mono text-xs font-semibold text-foreground">
                  {entry.referred_by}
                </dd>
              </div>
            )}
          </dl>
        </section>

        {/* Progress Timeline */}
        <section className="rounded-xl border border-border bg-card shadow-xs">
          <div className="border-b border-border px-6 py-4">
            <h2 className="font-heading text-base font-semibold text-foreground">
              Distribution Timeline
            </h2>
            <p className="text-xs text-muted-foreground">
              Current stage of your entry.
            </p>
          </div>
          <div className="p-6">
            <ol className="space-y-5">
              {TIMELINE_STEPS.map((step, index) => {
                const completed = statusMeta.stage > step.stage;
                const current = statusMeta.stage === step.stage;
                const isLast = index === TIMELINE_STEPS.length - 1;

                return (
                  <li key={step.stage} className="relative flex gap-3.5">
                    {!isLast && (
                      <span
                        className={cn(
                          "absolute left-[13px] top-7 h-[calc(100%-4px)] w-px",
                          completed ? "bg-emerald-500/50" : "bg-border"
                        )}
                      />
                    )}
                    <div
                      className={cn(
                        "relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold",
                        completed &&
                          "border-emerald-500/30 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
                        current &&
                          "border-primary/40 bg-primary/15 text-primary",
                        !completed &&
                          !current &&
                          "border-border bg-muted text-muted-foreground"
                      )}
                    >
                      {completed ? (
                        <Icon icon="lucide:check" width={13} />
                      ) : (
                        step.stage
                      )}
                    </div>
                    <div className="pt-0.5">
                      <p
                        className={cn(
                          "text-sm font-semibold",
                          completed || current
                            ? "text-foreground"
                            : "text-muted-foreground"
                        )}
                      >
                        {step.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                        {step.detail}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>

            <div className="mt-6 border-t border-border pt-4">
              <Link
                href="/faq"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
              >
                <Icon icon="lucide:help-circle" width={13} />
                Read Giveaway FAQ
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
