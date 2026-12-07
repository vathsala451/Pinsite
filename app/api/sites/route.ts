import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import type { WebsiteConfig } from "@/lib/ai/schema";
import { requireApiUser } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { places, sites } from "@/lib/db/schema";
import type { PlaceDetails } from "@/lib/places/types";

export async function GET() {
  const auth = await requireApiUser();
  if (auth.response) return auth.response;
  const rows = await db
    .select({
      id: sites.id,
      slug: sites.slug,
      placeId: sites.placeId,
      category: sites.category,
      config: sites.config,
      status: sites.status,
      createdAt: sites.createdAt,
      updatedAt: sites.updatedAt,
      publishedAt: sites.publishedAt,
      placeRaw: places.rawDetails,
    })
    .from(sites)
    .leftJoin(places, eq(sites.placeId, places.placeId))
    .where(eq(sites.userId, auth.user.id))
    .orderBy(desc(sites.updatedAt));

  const items = rows.map((r) => {
    const place = (r.placeRaw ?? null) as PlaceDetails | null;
    const config = r.config as WebsiteConfig;
    const heroIdx = config.hero?.imageIndex ?? 0;
    const heroPhotoName =
      typeof heroIdx === "number" && place?.photos?.[heroIdx]?.name
        ? place.photos[heroIdx].name
        : place?.photos?.[0]?.name ?? null;
    const uploadedHeroUrl =
      config.ownerInputs?.heroPhotoUrl ||
      config.ownerInputs?.uploadedPhotos?.[0]?.url ||
      null;

    return {
      id: r.id,
      slug: r.slug,
      placeId: r.placeId,
      name: place?.displayName?.text || config.seo?.title || r.slug,
      category: r.category,
      status: r.status,
      heroPhotoName,
      uploadedHeroUrl,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
      publishedAt: r.publishedAt,
    };
  });

  return NextResponse.json({ ok: true, sites: items });
}
