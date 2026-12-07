import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiUser } from "@/lib/auth/guards";
import { getUsage } from "@/lib/auth/limits";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";

export const dynamic = "force-dynamic";

const ProfilePatchSchema = z.object({
  name: z.string().trim().min(1, "Display name cannot be empty.").max(80).optional(),
  phone: z.string().trim().max(40).optional(),
  company: z.string().trim().max(120).optional(),
  role: z.string().trim().max(80).optional(),
  location: z.string().trim().max(120).optional(),
  websiteUrl: z
    .string()
    .trim()
    .max(200)
    .refine(
      (val) => !val || /^https?:\/\//i.test(val),
      "Website URL must start with http:// or https://"
    )
    .optional(),
  bio: z.string().trim().max(500).optional(),
  billingName: z.string().trim().max(120).optional(),
  billingEmail: z
    .string()
    .trim()
    .max(180)
    .refine(
      (val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      "Enter a valid billing email address."
    )
    .optional(),
  billingAddress: z.string().trim().max(300).optional(),
  billingCycle: z.enum(["monthly", "annual"]).optional(),
  notificationPrefs: z
    .object({
      weeklySummary: z.boolean().optional(),
      placesRefreshAlerts: z.boolean().optional(),
      productUpdates: z.boolean().optional(),
    })
    .optional(),
});

export async function GET() {
  const auth = await requireApiUser();
  if (auth.response) return auth.response;

  const rows = await db
    .select()
    .from(users)
    .where(eq(users.id, auth.user.id))
    .limit(1);
  const row = rows[0];
  if (!row) {
    return NextResponse.json({ ok: false, error: "Account not found." }, { status: 404 });
  }

  const usage = await getUsage(auth.user.id);
  const { passwordHash, googleSub, ...safe } = row;
  return NextResponse.json({
    ok: true,
    profile: {
      ...safe,
      hasPassword: Boolean(passwordHash),
      hasGoogle: Boolean(googleSub),
    },
    usage,
  });
}

export async function PATCH(request: Request) {
  const auth = await requireApiUser();
  if (auth.response) return auth.response;

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) {
    return NextResponse.json(
      { ok: false, error: "Invalid request body." },
      { status: 400 }
    );
  }

  const parsed = ProfilePatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: parsed.error.issues[0]?.message || "Invalid profile input.",
      },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const updates: Record<string, unknown> = {
    updatedAt: Date.now(),
  };

  if (data.name !== undefined) updates.name = data.name;
  if (data.phone !== undefined) updates.phone = data.phone || null;
  if (data.company !== undefined) updates.company = data.company || null;
  if (data.role !== undefined) updates.role = data.role || null;
  if (data.location !== undefined) updates.location = data.location || null;
  if (data.websiteUrl !== undefined) updates.websiteUrl = data.websiteUrl || null;
  if (data.bio !== undefined) updates.bio = data.bio || null;
  if (data.billingName !== undefined) updates.billingName = data.billingName || null;
  if (data.billingEmail !== undefined) updates.billingEmail = data.billingEmail || null;
  if (data.billingAddress !== undefined) updates.billingAddress = data.billingAddress || null;
  if (data.billingCycle !== undefined) updates.billingCycle = data.billingCycle;
  if (data.notificationPrefs !== undefined) updates.notificationPrefs = data.notificationPrefs;

  await db.update(users).set(updates).where(eq(users.id, auth.user.id));

  const updatedRows = await db
    .select()
    .from(users)
    .where(eq(users.id, auth.user.id))
    .limit(1);
  const row = updatedRows[0]!;
  const { passwordHash, googleSub, ...safe } = row;

  return NextResponse.json({
    ok: true,
    profile: {
      ...safe,
      hasPassword: Boolean(passwordHash),
      hasGoogle: Boolean(googleSub),
    },
  });
}
