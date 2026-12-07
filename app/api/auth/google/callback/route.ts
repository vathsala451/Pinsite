import { NextResponse } from "next/server";
import {
  exchangeCodeForProfile,
  getAppUrl,
  isGoogleAuthConfigured,
  upsertGoogleUser,
} from "@/lib/auth/google";
import {
  OAUTH_COOKIE,
  createSession,
  safeNextPath,
  verifyPayload,
} from "@/lib/auth/session";

export const dynamic = "force-dynamic";

function fail(code: string, next: string) {
  const res = NextResponse.redirect(
    `${getAppUrl()}/signin?error=${code}&next=${encodeURIComponent(next)}`
  );
  res.cookies.set(OAUTH_COOKIE, "", { path: "/", maxAge: 0 });
  return res;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const cookieHeader = request.headers.get("cookie") ?? "";
  const raw = cookieHeader
    .split(/;\s*/)
    .find((c) => c.startsWith(`${OAUTH_COOKIE}=`))
    ?.slice(OAUTH_COOKIE.length + 1);
  const saved = verifyPayload<{ state?: string; next?: string }>(raw);
  const next = safeNextPath(saved?.next);

  if (!isGoogleAuthConfigured()) return fail("not_configured", next);
  if (url.searchParams.get("error")) return fail("cancelled", next);

  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  if (!code || !state || !saved?.state || saved.state !== state) {
    return fail("state", next);
  }

  try {
    const profile = await exchangeCodeForProfile(code);
    const userId = await upsertGoogleUser(profile);
    await createSession(userId);
  } catch (err) {
    console.error("[Pinsite auth] Google sign-in failed:", err);
    return fail("failed", next);
  }

  const res = NextResponse.redirect(`${getAppUrl()}${next}`);
  res.cookies.set(OAUTH_COOKIE, "", { path: "/", maxAge: 0 });
  return res;
}
