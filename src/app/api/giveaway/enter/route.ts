import { NextResponse } from "next/server";
import { VALID_CODE_SET } from "@/config/links";
import {
  createSessionToken,
  generateReferralCode,
  getSessionCookieOptions,
  normalizeEmail,
  normalizeSecretCode,
  verifySecretCode,
} from "@/lib/auth";
import {
  DEFAULT_PENDING_AMOUNT,
  GIVEAWAY_TABLE,
  isValidEmail,
  isValidEthAddress,
} from "@/lib/giveaway";
import {
  getSupabaseAdmin,
  getSupabaseConfigError,
  isSupabaseConfigured,
} from "@/lib/supabase";

interface EnterGiveawayBody {
  email?: string;
  wallet?: string;
  secretCode?: string;
  referredBy?: string;
}

export async function POST(request: Request) {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { error: getSupabaseConfigError() },
        { status: 503 }
      );
    }

    const body = (await request.json().catch(() => null)) as EnterGiveawayBody | null;
    if (!body) {
      return NextResponse.json(
        { error: "Invalid request payload." },
        { status: 400 }
      );
    }

    const email = typeof body.email === "string" ? normalizeEmail(body.email) : "";
    const wallet = typeof body.wallet === "string" ? body.wallet.trim() : "";
    const secretCode =
      typeof body.secretCode === "string"
        ? normalizeSecretCode(body.secretCode)
        : "";
    const rawRef =
      typeof body.referredBy === "string"
        ? body.referredBy.trim().toUpperCase()
        : "";

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    if (wallet && !isValidEthAddress(wallet)) {
      return NextResponse.json(
        { error: "Please provide a valid Ethereum wallet address (0x…)." },
        { status: 400 }
      );
    }

    if (!secretCode || !VALID_CODE_SET.has(secretCode)) {
      return NextResponse.json(
        {
          error:
            "Invalid secret code. That code does not match any issued QuestOrbit desktop code — please unzip and run the app to verify your code.",
        },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();

    // Check if an entry already exists for this email
    const { data: existing, error: lookupError } = await supabase
      .from(GIVEAWAY_TABLE)
      .select(
        "id, email, secret_code, wallet_address, status, pending_amount, referral_code, created_at"
      )
      .eq("email", email)
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();

    if (lookupError) {
      console.error("Failed to check for an existing giveaway entry.", {
        code: lookupError.code,
        message: lookupError.message,
        details: lookupError.details,
        hint: lookupError.hint,
      });
      return NextResponse.json(
        {
          error:
            process.env.NODE_ENV !== "production"
              ? `Database error (${lookupError.code ?? "unknown"}): ${lookupError.message}`
              : "Database error while checking existing entry.",
        },
        { status: 500 }
      );
    }

    if (existing) {
      if (!verifySecretCode(existing.secret_code, secretCode)) {
        return NextResponse.json(
          {
            error:
              "This email is already registered with a different secret code. Sign in on the dashboard using your original code.",
          },
          { status: 409 }
        );
      }

      const token = createSessionToken({
        id: existing.id,
        email: existing.email,
      });

      const response = NextResponse.json({
        alreadyEntered: true,
        message:
          "Your record already exists for this email and secret code. We signed you back in so you can view your dashboard.",
        entry: {
          id: existing.id,
          email: existing.email,
          wallet_address: existing.wallet_address,
          status: existing.status,
          pending_amount: Number(existing.pending_amount),
          referral_code: existing.referral_code,
          created_at: existing.created_at,
        },
      });
      response.cookies.set({ ...getSessionCookieOptions(), value: token });
      return response;
    }

    // Validate referral code format & confirm it exists
    let referredBy: string | null = null;
    if (/^QO-[A-Z0-9]{6}$/.test(rawRef)) {
      const { data: referrer } = await supabase
        .from(GIVEAWAY_TABLE)
        .select("referral_code")
        .eq("referral_code", rawRef)
        .maybeSingle();
      if (referrer?.referral_code) {
        referredBy = referrer.referral_code;
      }
    }

    // Insert with retry if randomly generated referral code collides
    let created: {
      id: string;
      email: string;
      wallet_address: string | null;
      status: string;
      pending_amount: number;
      referral_code: string;
      created_at: string;
    } | null = null;
    let insertErrorMessage = "Failed to save your giveaway entry.";

    for (let attempt = 0; attempt < 5; attempt++) {
      const referralCode = generateReferralCode();
      const { data, error } = await supabase
        .from(GIVEAWAY_TABLE)
        .insert({
          email,
          secret_code: secretCode,
          wallet_address: wallet || null,
          status: "Pending",
          pending_amount: DEFAULT_PENDING_AMOUNT,
          referral_code: referralCode,
          referred_by: referredBy,
        })
        .select(
          "id, email, wallet_address, status, pending_amount, referral_code, created_at"
        )
        .single();

      if (!error && data) {
        created = {
          id: data.id,
          email: data.email,
          wallet_address: data.wallet_address,
          status: data.status,
          pending_amount: Number(data.pending_amount),
          referral_code: data.referral_code,
          created_at: data.created_at,
        };
        break;
      }

      // Unique email conflict (race condition)
      if (error?.code === "23505" && error.message?.includes("email")) {
        return NextResponse.json(
          { error: "This email is already entered in the giveaway." },
          { status: 409 }
        );
      }

      // Otherwise retry only on referral_code uniqueness collision
      if (error?.code !== "23505") {
        insertErrorMessage = error?.message || insertErrorMessage;
        break;
      }
    }

    if (!created) {
      return NextResponse.json({ error: insertErrorMessage }, { status: 500 });
    }

    const token = createSessionToken({
      id: created.id,
      email: created.email,
    });

    const response = NextResponse.json(
      { alreadyEntered: false, entry: created },
      { status: 201 }
    );
    response.cookies.set({ ...getSessionCookieOptions(), value: token });
    return response;
  } catch {
    return NextResponse.json(
      { error: "Unable to process your entry right now. Please try again." },
      { status: 500 }
    );
  }
}