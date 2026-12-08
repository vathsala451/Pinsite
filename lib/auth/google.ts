import crypto from "node:crypto";
import { count, eq, isNull, sql } from "drizzle-orm";
import { db, ensureDbReady } from "@/lib/db";
import { sites, users } from "@/lib/db/schema";

export function getAppUrl(): string {
  return (
    process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/+$/, "") ||
    "http://localhost:3000"
  );
}

export function isGoogleAuthConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID?.trim() &&
      process.env.GOOGLE_CLIENT_SECRET?.trim()
  );
}

export function getRedirectUri(): string {
  return `${getAppUrl()}/api/auth/google/callback`;
}

export function buildGoogleAuthUrl(state: string, loginHint?: string): string {
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!.trim(),
    redirect_uri: getRedirectUri(),
    response_type: "code",
    scope: "openid email profile",
    state,
    prompt: "select_account",
  });
  if (loginHint?.trim()) {
    params.set("login_hint", loginHint.trim());
  }
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

interface GoogleIdClaims {
  iss?: string;
  aud?: string;
  sub?: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
  picture?: string;
  exp?: number;
}

/**
 * Exchanges the authorization code for tokens. The id_token is received
 * directly from Google's token endpoint over TLS, so (per Google's OpenID
 * Connect docs) signature validation can be skipped; we still check iss/aud/exp.
 */
export async function exchangeCodeForProfile(code: string) {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID!.trim(),
      client_secret: process.env.GOOGLE_CLIENT_SECRET!.trim(),
      redirect_uri: getRedirectUri(),
      grant_type: "authorization_code",
    }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Google rejected the sign-in code.");
  const tokens = (await res.json()) as { id_token?: string };
  if (!tokens.id_token) throw new Error("Google did not return an identity token.");

  const payloadPart = tokens.id_token.split(".")[1];
  if (!payloadPart) throw new Error("Malformed identity token.");
  const claims = JSON.parse(
    Buffer.from(payloadPart, "base64url").toString("utf8")
  ) as GoogleIdClaims;

  const issOk =
    claims.iss === "https://accounts.google.com" ||
    claims.iss === "accounts.google.com";
  if (!issOk || claims.aud !== process.env.GOOGLE_CLIENT_ID!.trim()) {
    throw new Error("Identity token was not issued for this app.");
  }
  if (!claims.exp || claims.exp < Date.now() / 1000) {
    throw new Error("Identity token expired.");
  }
  if (!claims.sub || !claims.email) {
    throw new Error("Google account is missing an email address.");
  }
  if (claims.email_verified === false) {
    throw new Error("Your Google email address is not verified.");
  }
  return {
    sub: claims.sub,
    email: claims.email,
    name: claims.name ?? null,
    picture: claims.picture ?? null,
  };
}

/**
 * Creates or updates the user. The very first account to sign in adopts any
 * websites created before accounts existed (single-owner local installs).
 */
export async function upsertGoogleUser(profile: {
  sub: string;
  email: string;
  name: string | null;
  picture: string | null;
}): Promise<string> {
  await ensureDbReady();
  const now = Date.now();
  const existing = await db
    .select()
    .from(users)
    .where(eq(users.googleSub, profile.sub))
    .limit(1);

  if (existing[0]) {
    await db
      .update(users)
      .set({
        email: profile.email.toLowerCase(),
        name: existing[0].name || profile.name,
        picture: existing[0].picture || profile.picture,
        lastLoginAt: now,
      })
      .where(eq(users.id, existing[0].id));
    return existing[0].id;
  }

  const byEmail = await db
    .select()
    .from(users)
    .where(sql`lower(${users.email}) = ${profile.email.toLowerCase()}`)
    .limit(1);

  if (byEmail[0]) {
    await db
      .update(users)
      .set({
        googleSub: profile.sub,
        name: byEmail[0].name || profile.name,
        picture: byEmail[0].picture || profile.picture,
        lastLoginAt: now,
      })
      .where(eq(users.id, byEmail[0].id));
    return byEmail[0].id;
  }

  const [{ n: userCount } = { n: 0 }] = await db
    .select({ n: count() })
    .from(users);
  const id = crypto.randomUUID();
  await db.insert(users).values({
    id,
    googleSub: profile.sub,
    email: profile.email.toLowerCase(),
    name: profile.name,
    picture: profile.picture,
    createdAt: now,
    lastLoginAt: now,
  });

  if (userCount === 0) {
    await db.update(sites).set({ userId: id }).where(isNull(sites.userId));
  }
  return id;
}
