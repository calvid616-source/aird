import { NextResponse } from "next/server";
import {
  createSessionToken,
  getSessionCookieOptions,
  normalizeEmail,
  normalizeSecretCode,
  verifySecretCode,
} from "@/lib/auth";
import { GIVEAWAY_TABLE, isValidEmail } from "@/lib/giveaway";
import {
  getSupabaseAdmin,
  getSupabaseConfigError,
  isSupabaseConfigured,
} from "@/lib/supabase";

interface LoginBody {
  email?: string;
  secretCode?: string;
}

export async function POST(request: Request) {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { error: getSupabaseConfigError() },
        { status: 503 }
      );
    }

    const body = (await request.json().catch(() => null)) as LoginBody | null;
    if (!body) {
      return NextResponse.json(
        { error: "Invalid request payload." },
        { status: 400 }
      );
    }

    const email = typeof body.email === "string" ? normalizeEmail(body.email) : "";
    const secretCode =
      typeof body.secretCode === "string"
        ? normalizeSecretCode(body.secretCode)
        : "";

    if (!isValidEmail(email) || !secretCode) {
      return NextResponse.json(
        { error: "Please enter both a valid email address and your secret code." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();

    const { data: entry, error } = await supabase
      .from(GIVEAWAY_TABLE)
      .select("id, email, secret_code")
      .eq("email", email)
      .maybeSingle();

    if (error) {
      console.error("Failed to look up giveaway entry during login.", {
        code: error.code,
        message: error.message,
      });
      return NextResponse.json(
        {
          error:
            process.env.NODE_ENV !== "production"
              ? `Database error (${error.code ?? "unknown"}): ${error.message}`
              : "Unable to verify credentials right now. Please try again.",
        },
        { status: 500 }
      );
    }

    if (!entry || !verifySecretCode(entry.secret_code, secretCode)) {
      return NextResponse.json(
        { error: "Invalid email or secret code. Please check your details and try again." },
        { status: 401 }
      );
    }

    const token = createSessionToken({ id: entry.id, email: entry.email });
    const response = NextResponse.json({
      ok: true,
      user: { id: entry.id, email: entry.email },
    });
    response.cookies.set({ ...getSessionCookieOptions(), value: token });
    return response;
  } catch {
    return NextResponse.json(
      { error: "Unexpected error during sign in. Please try again." },
      { status: 500 }
    );
  }
}
