import crypto from "crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";

export const SESSION_COOKIE_NAME = "qo_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface SessionPayload {
  id: string;
  email: string;
  iat: number;
  exp: number;
}

function getSigningSecret(): string {
  const explicit = process.env.SESSION_SECRET?.trim();
  if (explicit && !explicit.includes("replace-with-a-64-char")) {
    return explicit;
  }

  const serviceKey = (
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY
  )?.trim();
  if (serviceKey && !serviceKey.includes("your-supabase-")) {
    return crypto
      .createHash("sha256")
      .update(`questorbit-session:${serviceKey}`)
      .digest("hex");
  }

  // Only used when neither secret is configured (local unconfigured dev/build)
  return "questorbit-unconfigured-local-dev-secret";
}

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function base64UrlDecode(input: string): Buffer {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/");
  const padLength = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + "=".repeat(padLength), "base64");
}

function sign(data: string): string {
  const digest = crypto
    .createHmac("sha256", getSigningSecret())
    .update(data)
    .digest();
  return base64UrlEncode(digest);
}

export function createSessionToken(user: { id: string; email: string }): string {
  const now = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    id: user.id,
    email: user.email.toLowerCase(),
    iat: now,
    exp: now + SESSION_MAX_AGE_SECONDS,
  };
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  const signature = sign(encodedPayload);
  return `${encodedPayload}.${signature}`;
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encodedPayload, receivedSig] = parts;
  if (!encodedPayload || !receivedSig) return null;

  const expectedSig = sign(encodedPayload);
  const receivedBuf = Buffer.from(receivedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");

  if (
    receivedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(receivedBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      base64UrlDecode(encodedPayload).toString("utf8")
    ) as SessionPayload;

    if (
      typeof parsed?.id !== "string" ||
      typeof parsed?.email !== "string" ||
      typeof parsed?.exp !== "number"
    ) {
      return null;
    }

    const now = Math.floor(Date.now() / 1000);
    if (parsed.exp <= now) return null;

    return parsed;
  } catch {
    return null;
  }
}

export async function getSessionFromCookies(): Promise<SessionPayload | null> {
  await connection();
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(raw);
}

export function getSessionCookieOptions() {
  return {
    name: SESSION_COOKIE_NAME,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  };
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function normalizeSecretCode(code: string): string {
  return code.trim().toUpperCase();
}

export function verifySecretCode(storedCode: string, inputCode: string): boolean {
  const a = Buffer.from(normalizeSecretCode(storedCode), "utf8");
  const b = Buffer.from(normalizeSecretCode(inputCode), "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function generateReferralCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.randomBytes(6);
  let suffix = "";
  for (let i = 0; i < 6; i++) {
    suffix += chars[bytes[i] % chars.length];
  }
  return `QO-${suffix}`;
}
