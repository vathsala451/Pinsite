import { eq } from "drizzle-orm";
import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { sites } from "@/lib/db/schema";
import { getEnvStatus } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const env = getEnvStatus();
  const base = env.appUrl.replace(/\/+$/, "");

  const published = await db
    .select({ slug: sites.slug, updatedAt: sites.updatedAt })
    .from(sites)
    .where(eq(sites.status, "published"));

  return [
    {
      url: base,
      lastModified: new Date(),
    },
    ...published.map((s) => ({
      url: `${base}/s/${s.slug}`,
      lastModified: new Date(s.updatedAt),
    })),
  ];
}
