import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { WebsiteConfigSchema, sanitizeWebsiteConfig } from "@/lib/ai/schema";
import { getOwnedSite, requireApiUser, siteNotFound } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { places, sites } from "@/lib/db/schema";
import type { PlaceDetails } from "@/lib/places/types";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiUser();
  if (auth.response) return auth.response;
  const { id } = await context.params;
  const site = await getOwnedSite(id, auth.user.id);
  if (!site) return siteNotFound();

  const placeRows = await db
    .select()
    .from(places)
    .where(eq(places.placeId, site.placeId))
    .limit(1);

  return NextResponse.json({
    ok: true,
    site,
    place: placeRows[0]?.rawDetails ?? null,
  });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiUser();
  if (auth.response) return auth.response;
  const { id } = await context.params;
  const existing = await getOwnedSite(id, auth.user.id);
  if (!existing) return siteNotFound();

  const body = (await request.json().catch(() => null)) as {
    config?: unknown;
    status?: unknown;
    slug?: unknown;
    name?: unknown;
  } | null;

  if (!body) {
    return NextResponse.json(
      { ok: false, error: "Invalid request body." },
      { status: 400 }
    );
  }

  const placeRows = await db
    .select()
    .from(places)
    .where(eq(places.placeId, existing.placeId))
    .limit(1);
  const place = (placeRows[0]?.rawDetails ?? { id: existing.placeId }) as PlaceDetails;

  let nextConfig = existing.config as ReturnType<typeof sanitizeWebsiteConfig>;
  let nextCategory = existing.category;

  if (body.config !== undefined) {
    const parsed = WebsiteConfigSchema.safeParse(body.config);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.message },
        { status: 400 }
      );
    }
    nextConfig = sanitizeWebsiteConfig(parsed.data, place);
    nextCategory = nextConfig.category;
  }

  if (typeof body.name === "string" && body.name.trim()) {
    nextConfig = {
      ...nextConfig,
      seo: {
        ...nextConfig.seo,
        title: body.name.trim(),
      },
    };
  }

  let nextStatus = existing.status;
  let nextPublishedAt = existing.publishedAt;
  if (body.status === "published" || body.status === "draft") {
    nextStatus = body.status;
    if (body.status === "published" && !nextPublishedAt) {
      nextPublishedAt = Date.now();
    }
  }

  const now = Date.now();
  await db
    .update(sites)
    .set({
      category: nextCategory,
      config: nextConfig,
      status: nextStatus,
      updatedAt: now,
      publishedAt: nextPublishedAt,
    })
    .where(eq(sites.id, id));

  const updated = await db.select().from(sites).where(eq(sites.id, id)).limit(1);
  return NextResponse.json({ ok: true, site: updated[0] });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiUser();
  if (auth.response) return auth.response;
  const { id } = await context.params;
  const owned = await getOwnedSite(id, auth.user.id);
  if (!owned) return siteNotFound();
  await db.delete(sites).where(eq(sites.id, id));
  return NextResponse.json({ ok: true });
}
