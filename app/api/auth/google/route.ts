import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { buildGoogleAuthUrl, getAppUrl, isGoogleAuthConfigured } from "@/lib/auth/google";
import {
  OAUTH_COOKIE,
  isSecureCookie,
  safeNextPath,
  signPayload,
} from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const next = safeNextPath(url.searchParams.get("next"));
  const loginHint = url.searchParams.get("login_hint")?.trim() || undefined;

  if (!isGoogleAuthConfigured()) {
    return NextResponse.redirect(
      `${getAppUrl()}/signin?error=not_configured&next=${encodeURIComponent(next)}`
    );
  }

  const state = crypto.randomBytes(16).toString("hex");
  const res = NextResponse.redirect(buildGoogleAuthUrl(state, loginHint));
  res.cookies.set(
    OAUTH_COOKIE,
    signPayload({ state, next, exp: Math.floor(Date.now() / 1000) + 600 }),
    {
      httpOnly: true,
      sameSite: "lax",
      secure: isSecureCookie(),
      path: "/",
      maxAge: 600,
    }
  );
  return res;
}
