import { NextResponse } from "next/server";
import { getUsage } from "@/lib/auth/limits";
import { getCurrentUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ ok: true, user: null });
  const usage = await getUsage(user.id);
  return NextResponse.json({ ok: true, user, usage });
}
