import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { dataDir, db, ensureDbReady } from "@/lib/db";
import { users, type UserRow } from "@/lib/db/schema";

export const SESSION_COOKIE = "pinsite_session";
export const OAUTH_COOKIE = "pinsite_oauth";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30;

let cachedSecret: string | null = null;

/**
 * Signing secret for session + OAuth state cookies.
 * Uses AUTH_SECRET when set; otherwise generates one once and stores it in the
 * data dir so sessions survive restarts (works with the persistent disk).
 */
function getSecret(): string {
  if (cachedSecret) return cachedSecret;
  const fromEnv = process.env.AUTH_SECRET?.trim();
  if (fromEnv) {
    cachedSecret = fromEnv;
    return cachedSecret;
  }
  const file = path.join(dataDir, "auth-secret");
  try {
    cachedSecret = fs.readFileSync(file, "utf8").trim();
    if (cachedSecret) return cachedSecret;
  } catch {
    // fall through and create
  }
  cachedSecret = crypto.randomBytes(32).toString("hex");
  try {
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    fs.writeFileSync(file, cachedSecret, { mode: 0o600 });
  } catch {
    // On read-only serverless hosts, AUTH_SECRET env var should be configured.
  }
  return cachedSecret;
}

function b64url(input: Buffer | string): string {
  return Buffer.from(input).toString("base64url");
}

export function signPayload(payload: Record<string, unknown>): string {
  const body = b64url(JSON.stringify(payload));
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(body)
    .digest("base64url");
  return `${body}.${sig}`;
}

export function verifyPayload<T extends Record<string, unknown>>(
  token: string | undefined | null
): T | null {
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = crypto
    .createHmac("sha256", getSecret())
    .update(body)
    .digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (typeof parsed.exp === "number" && parsed.exp < Date.now() / 1000) {
      return null;
    }
    return parsed as T;
  } catch {
    return null;
  }
}

export function isSecureCookie(): boolean {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL?.trim() || "";
  return appUrl.startsWith("https://");
}

export async function createSession(userId: string): Promise<void> {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const store = await cookies();
  store.set(SESSION_COOKIE, signPayload({ uid: userId, exp }), {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureCookie(),
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureCookie(),
    path: "/",
    maxAge: 0,
  });
}

export type SessionUser = Pick<
  UserRow,
  "id" | "email" | "name" | "picture"
>;

/** Returns the signed-in user, or null. Safe to call from pages and routes. */
export async function getCurrentUser(): Promise<SessionUser | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  const payload = verifyPayload<{ uid?: string }>(token);
  if (!payload?.uid) return null;
  await ensureDbReady();
  const rows = await db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      picture: users.picture,
    })
    .from(users)
    .where(eq(users.id, payload.uid))
    .limit(1);
  return rows[0] ?? null;
}

/** Only allow same-site relative redirects. */
export function safeNextPath(raw: string | null | undefined): string {
  if (!raw) return "/sites";
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\")) {
    return "/sites";
  }
  return raw;
}
