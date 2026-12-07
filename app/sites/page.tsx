import { desc, eq } from "drizzle-orm";
import {
  SitesDashboardClient,
  type SiteSummaryItem,
} from "@/components/app/SitesDashboardClient";
import { AppHeader } from "@/components/layout/AppHeader";
import { Footer } from "@/components/layout/Footer";
import type { WebsiteConfig } from "@/lib/ai/schema";
import { requirePageUser } from "@/lib/auth/guards";
import { getUsage } from "@/lib/auth/limits";
import { db } from "@/lib/db";
import { places, sites } from "@/lib/db/schema";
import type { PlaceDetails } from "@/lib/places/types";

export const dynamic = "force-dynamic";

export default async function SitesPage() {
  const user = await requirePageUser("/sites");
  const usage = await getUsage(user.id);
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
    .where(eq(sites.userId, user.id))
    .orderBy(desc(sites.updatedAt));

  const items: SiteSummaryItem[] = rows.map((r) => {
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
      name: config.seo?.title || place?.displayName?.text || r.slug,
      category: r.category,
      status: r.status,
      heroPhotoName,
      uploadedHeroUrl,
      template: config.template ?? null,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
      publishedAt: r.publishedAt,
    };
  });

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AppHeader activePath="sites" />
      <main className="flex-1 pt-16">
        <SitesDashboardClient
          initialSites={items}
          userName={user.name}
          usage={usage}
        />
      </main>
      <Footer />
    </div>
  );
}
