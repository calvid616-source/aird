import {
  GIVEAWAY_TABLE,
  type GiveawayEntryPublic,
  type GiveawayStatus,
} from "@/lib/giveaway";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import type { SessionPayload } from "@/lib/auth";

export interface DashboardDataResult {
  configured: boolean;
  entry: GiveawayEntryPublic | null;
  error?: string;
}

export async function getDashboardData(
  session: SessionPayload
): Promise<DashboardDataResult> {
  if (!isSupabaseConfigured()) {
    return {
      configured: false,
      entry: null,
      error: "Supabase credentials are not configured in .env.local yet.",
    };
  }

  try {
    const supabase = getSupabaseAdmin();

    const { data: row, error } = await supabase
      .from(GIVEAWAY_TABLE)
      .select(
        "id, email, wallet_address, status, pending_amount, referral_code, referred_by, created_at, updated_at"
      )
      .eq("id", session.id)
      .maybeSingle();

    if (error) {
      return {
        configured: true,
        entry: null,
        error: "Unable to load giveaway entry from database.",
      };
    }

    if (!row || row.email.toLowerCase() !== session.email.toLowerCase()) {
      return {
        configured: true,
        entry: null,
      };
    }

    const { count: referralCount } = await supabase
      .from(GIVEAWAY_TABLE)
      .select("id", { count: "exact", head: true })
      .eq("referred_by", row.referral_code);

    const entry: GiveawayEntryPublic = {
      id: row.id,
      email: row.email,
      wallet_address: row.wallet_address ?? null,
      status: (row.status ?? "Pending") as GiveawayStatus,
      pending_amount: Number(row.pending_amount ?? 0),
      referral_code: row.referral_code,
      referred_by: row.referred_by ?? null,
      referral_count: referralCount ?? 0,
      created_at: row.created_at,
      updated_at: row.updated_at,
    };

    return {
      configured: true,
      entry,
    };
  } catch {
    return {
      configured: true,
      entry: null,
      error: "Unexpected error connecting to Supabase.",
    };
  }
}
