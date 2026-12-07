import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { SiteEditorClient } from "@/components/editor/SiteEditorClient";
import type { WebsiteConfig } from "@/lib/ai/schema";
import { requirePageUser } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { places, sites } from "@/lib/db/schema";
import { getEnvStatus } from "@/lib/env";
import type { PlaceDetails } from "@/lib/places/types";

export const dynamic = "force-dynamic";

export default async function EditorPage({
  params,
}: {
  params: Promise<{ siteId: string }>;
}) {
  const { siteId } = await params;
  const user = await requirePageUser(`/editor/${siteId}`);

  const siteRows = await db
    .select()
    .from(sites)
    .where(and(eq(sites.id, siteId), eq(sites.userId, user.id)))
    .limit(1);
  const site = siteRows[0];

  if (!site) {
    notFound();
  }

  const placeRows = await db
    .select()
    .from(places)
    .where(eq(places.placeId, site.placeId))
    .limit(1);
  const place = (placeRows[0]?.rawDetails ?? {
    id: site.placeId,
  }) as PlaceDetails;

  const env = getEnvStatus();

  return (
    <SiteEditorClient
      siteId={site.id}
      initialSlug={site.slug}
      initialStatus={site.status}
      initialConfig={site.config as WebsiteConfig}
      place={place}
      appUrl={env.appUrl}
    />
  );
}
