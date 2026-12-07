import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { sites } from "@/lib/db/schema";
import { getCurrentUser, type SessionUser } from "./session";

export function unauthorized() {
  return NextResponse.json(
    { ok: false, code: "UNAUTHENTICATED", error: "Sign in to continue." },
    { status: 401 }
  );
}

/** For route handlers: returns the user or a ready-made 401 response. */
export async function requireApiUser(): Promise<
  { user: SessionUser; response?: undefined } | { user?: undefined; response: NextResponse }
> {
  const user = await getCurrentUser();
  if (!user) return { response: unauthorized() };
  return { user };
}

/** For server components: redirects to /signin and returns to `nextPath`. */
export async function requirePageUser(nextPath: string): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/signin?next=${encodeURIComponent(nextPath)}`);
  }
  return user;
}

/** Loads a site only if the user owns it. Missing and foreign sites look identical (404). */
export async function getOwnedSite(siteId: string, userId: string) {
  const rows = await db
    .select()
    .from(sites)
    .where(and(eq(sites.id, siteId), eq(sites.userId, userId)))
    .limit(1);
  return rows[0] ?? null;
}

export function siteNotFound() {
  return NextResponse.json(
    { ok: false, error: "Website not found." },
    { status: 404 }
  );
}
