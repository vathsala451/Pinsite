import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { SitePreviewFrameClient } from "@/components/editor/SitePreviewFrameClient";
import type { WebsiteConfig } from "@/lib/ai/schema";
import { requirePageUser } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { places, sites } from "@/lib/db/schema";
import type { PlaceDetails } from "@/lib/places/types";

export const dynamic = "force-dynamic";

export default async function EditorIframePreviewPage({
  params,
}: {
  params: Promise<{ siteId: string }>;
}) {
  const { siteId } = await params;
  const user = await requirePageUser(`/editor/${siteId}/preview`);

  const siteRows = await db
    .select()
    .from(sites)
    .where(and(eq(sites.id, siteId), eq(sites.userId, user.id)))
    .limit(1);
  const site = siteRows[0];
  if (!site) notFound();

  const placeRows = await db
    .select()
    .from(places)
    .where(eq(places.placeId, site.placeId))
    .limit(1);
  const place = (placeRows[0]?.rawDetails ?? { id: site.placeId }) as PlaceDetails;

  return (
    <SitePreviewFrameClient
      place={place}
      initialConfig={site.config as WebsiteConfig}
    />
  );
}
