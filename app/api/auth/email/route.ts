import crypto from "node:crypto";
import { count, eq, isNull, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { db, ensureDbReady } from "@/lib/db";
import { sites, users } from "@/lib/db/schema";

export const dynamic = "force-dynamic";

const CheckSchema = z.object({
  action: z.literal("check").optional(),
  email: z.string().trim().email("Enter a valid email address.").max(180),
});

const SignInSchema = z.object({
  action: z.literal("signin"),
  email: z.string().trim().email("Enter a valid email address.").max(180),
  password: z.string().min(1, "Password is required.").max(200),
});

const SignUpSchema = z.object({
  action: z.literal("signup"),
  email: z.string().trim().email("Enter a valid email address.").max(180),
  name: z.string().trim().min(1, "Display name is required.").max(80),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(200),
});

export async function POST(request: Request) {
  await ensureDbReady();
  const body = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  if (!body) {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const action = body.action;

  if (action === "signin") {
    const parsed = SignInSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Invalid email or password.",
        },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const rows = await db
      .select()
      .from(users)
      .where(sql`lower(${users.email}) = ${email}`)
      .limit(1);
    const user = rows[0];

    if (!user || !user.passwordHash) {
      return NextResponse.json(
        {
          ok: false,
          error: user
            ? "This account uses Google sign-in. Continue with Google above."
            : "No account found for that email.",
        },
        { status: 401 }
      );
    }

    if (!verifyPassword(parsed.data.password, user.passwordHash)) {
      return NextResponse.json(
        { ok: false, error: "Incorrect password. Please try again." },
        { status: 401 }
      );
    }

    await db
      .update(users)
      .set({ lastLoginAt: Date.now() })
      .where(eq(users.id, user.id));
    await createSession(user.id);
    return NextResponse.json({ ok: true });
  }

  if (action === "signup") {
    const parsed = SignUpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Invalid signup details.",
        },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const existing = await db
      .select({ id: users.id, passwordHash: users.passwordHash })
      .from(users)
      .where(sql`lower(${users.email}) = ${email}`)
      .limit(1);

    if (existing[0]) {
      return NextResponse.json(
        {
          ok: false,
          error: existing[0].passwordHash
            ? "An account with this email already exists. Sign in with your password."
            : "This email is already linked to Google sign-in. Continue with Google above.",
        },
        { status: 409 }
      );
    }

    const now = Date.now();
    const [{ n: userCount } = { n: 0 }] = await db
      .select({ n: count() })
      .from(users);
    const id = crypto.randomUUID();
    await db.insert(users).values({
      id,
      googleSub: null,
      email,
      name: parsed.data.name,
      picture: null,
      passwordHash: hashPassword(parsed.data.password),
      createdAt: now,
      lastLoginAt: now,
      updatedAt: now,
    });

    if (userCount === 0) {
      await db.update(sites).set({ userId: id }).where(isNull(sites.userId));
    }

    await createSession(id);
    return NextResponse.json({ ok: true });
  }

  const parsed = CheckSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: parsed.error.issues[0]?.message || "Enter a valid email address.",
      },
      { status: 400 }
    );
  }

  const email = parsed.data.email.toLowerCase();
  const rows = await db
    .select({
      id: users.id,
      name: users.name,
      passwordHash: users.passwordHash,
      googleSub: users.googleSub,
    })
    .from(users)
    .where(sql`lower(${users.email}) = ${email}`)
    .limit(1);
  const existing = rows[0];

  if (!existing) {
    return NextResponse.json({ ok: true, step: "signup" });
  }
  if (existing.passwordHash) {
    return NextResponse.json({
      ok: true,
      step: "password",
      name: existing.name ?? null,
    });
  }
  return NextResponse.json({
    ok: true,
    step: "google_only",
  });
}
